/* global document, location -- used by the functions that run inside the page */
// Checks the Lighthouse scores of every screen, on phone and on computer, on the production build
// in dist/.
//
// Alerts (and exits with an error) when a score is below FLOOR or lower than the one saved in
// lighthouse-baseline.json (beyond TOLERANCE). Needs Google Chrome.
//
// Usage: npm run lighthouse                         build, then check
//        npm run lighthouse -- --update-baseline    also save the scores as the new reference
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { cpus } from 'node:os';
import { dirname, extname, join, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import lighthouse, { desktopConfig } from 'lighthouse';
import puppeteer from 'puppeteer-core';

const FLOOR = 95;
// Performance is timed, so it moves by a point or two between identical runs. The rest is exact.
const TOLERANCE = { performance: 2, accessibility: 0, 'best-practices': 0 };
const CATEGORIES = ['performance', 'accessibility', 'best-practices'];
// Lighthouse's own presets; its default one is a phone.
const DEVICES = { phone: undefined, computer: desktopConfig };
const STEP_TIMEOUT = 10_000;
// Another program at work (tests, a build, an antivirus) makes the pages look slower than they are.
// Times in milliseconds.
const QUIET = { maxBusy: 0.25, sample: 500, samples: 3, giveUpAfter: 60_000 };
const updateBaseline = process.argv.includes('--update-baseline');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const baselineFile = join(root, 'scripts', 'lighthouse-baseline.json');
const baseline = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : {};

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};
const COMPRESSED = ['.html', '.js', '.css', '.json', '.webmanifest', '.svg'];

/** Serves dist/ the way nginx does in production: same security headers, gzip, index.html fallback. */
async function serveBuild() {
  const nginxHeaders = readFileSync(join(root, 'docker', 'security-headers.conf'), 'utf8');
  const headers = [...nginxHeaders.matchAll(/^add_header (\S+) "(.*)" always;/gm)];
  if (headers.length === 0) throw new Error('No header found in docker/security-headers.conf');

  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    let file = join(dist, pathname);
    if (!file.startsWith(dist + sep) || !existsSync(file) || statSync(file).isDirectory()) {
      file = join(dist, 'index.html');
    }
    const extension = extname(file);
    for (const [, name, value] of headers) response.setHeader(name, value);
    response.setHeader('Content-Type', MIME_TYPES[extension] ?? 'application/octet-stream');
    // No service worker: its cache would make a screen look faster than on a first visit.
    const body = pathname === '/registerSW.js' ? Buffer.alloc(0) : readFileSync(file);
    if (COMPRESSED.includes(extension)) {
      response.setHeader('Content-Encoding', 'gzip');
      response.end(gzipSync(body));
    } else {
      response.end(body);
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server;
}

async function clickButton(page, text) {
  const button = await page.waitForSelector(`button::-p-text(${text})`, { timeout: STEP_TIMEOUT });
  await button.click();
}

/** Owns every box and draws a game, so that the other screens have real content. */
async function prepareGame(page, url) {
  await page.goto(`${url}#/settings`);
  await clickButton(page, 'Select all');
  await page.goto(`${url}#/`);
  await clickButton(page, 'New game');
  await clickButton(page, 'Draw the game');
  await page.waitForFunction(() => location.hash === '#/game', { timeout: STEP_TIMEOUT });
}

/**
 * Starts the drawn game and draws turns until the nemesis plays, to have one of its cards on screen.
 * The session keeps the game when the audit reloads the page.
 */
async function startGame(page, url) {
  await page.goto(`${url}#/game`);
  await clickButton(page, 'Start the game');
  await page.waitForFunction(() => location.hash === '#/play', { timeout: STEP_TIMEOUT });
  // At most the 4 turns of the players come first. One nemesis has no card in the app.
  for (let turn = 0; turn < 5; turn++) {
    await clickButton(page, 'Draw turn');
    if (await page.$('main [aria-current=step]')) return;
  }
}

/** The share of the processor in use, from 0 to 1, over the next moment. */
async function busyShare() {
  const read = () => {
    const times = cpus().map((cpu) => cpu.times);
    const idle = times.reduce((sum, each) => sum + each.idle, 0);
    const all = times.reduce((sum, each) => sum + Object.values(each).reduce((a, b) => a + b), 0);
    return { idle, all };
  };
  const before = read();
  await sleep(QUIET.sample);
  const after = read();
  return 1 - (after.idle - before.idle) / (after.all - before.all || 1);
}

/** Audits that started although the computer was still busy. */
let busyAudits = 0;

/** Waits until the other programs leave the processor alone, for several samples in a row. */
async function waitForQuiet() {
  const start = Date.now();
  let quiet = 0;
  while (quiet < QUIET.samples) {
    if (Date.now() - start > QUIET.giveUpAfter) {
      busyAudits += 1;
      return;
    }
    quiet = (await busyShare()) < QUIET.maxBusy ? quiet + 1 : 0;
  }
  const extra = Date.now() - start - QUIET.samples * QUIET.sample;
  if (extra > 1000) console.log(`  (waited ${Math.round(extra / 1000)} s for a quiet computer)`);
}

async function audit(page, device, url, title) {
  await page.goto('about:blank');
  const session = await page.createCDPSession();
  await session.send('Network.clearBrowserCache');
  await session.detach();
  await waitForQuiet();

  // The page's storage holds the collection and the game: keep it.
  const flags = { onlyCategories: CATEGORIES, disableStorageReset: true, logLevel: 'error' };
  const { lhr } = await lighthouse(url, flags, DEVICES[device], page);
  if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
  const shown = await page.evaluate(() => document.querySelector('h1')?.textContent);
  if (shown !== title) throw new Error(`Expected the screen "${title}", got "${shown}"`);
  return lhr;
}

const scoresOf = (lhr) =>
  Object.fromEntries(CATEGORIES.map((id) => [id, Math.round(lhr.categories[id].score * 100)]));

const failedAudits = (lhr) =>
  CATEGORIES.flatMap((id) =>
    lhr.categories[id].auditRefs
      .filter(({ id: ref, weight }) => weight > 0 && (lhr.audits[ref].score ?? 1) < 0.9)
      .map(({ id: ref }) => `${id}: ${lhr.audits[ref].title}`),
  );

function alertsFor(device, screen, scores) {
  return CATEGORIES.flatMap((id) => {
    const before = baseline[device]?.[screen]?.[id];
    const name = `${screen} (${device})`;
    const alerts = [];
    if (scores[id] < FLOOR) alerts.push(`${name}: ${id} is ${scores[id]}, below ${FLOOR}`);
    if (scores[id] < before - TOLERANCE[id])
      alerts.push(`${name}: ${id} went down, ${before} -> ${scores[id]}`);
    return alerts;
  });
}

/** One run is enough for a good result; alerts and saved scores use the median of three runs. */
async function measure(page, device, screen, url, title) {
  const runs = [await audit(page, device, url, title)];
  if (updateBaseline || alertsFor(device, screen, scoresOf(runs[0])).length > 0) {
    runs.push(await audit(page, device, url, title), await audit(page, device, url, title));
  }
  const all = runs.map(scoresOf);
  const median = (id) => all.map((s) => s[id]).sort((a, b) => a - b)[(all.length - 1) / 2];
  const scores = Object.fromEntries(CATEGORIES.map((id) => [id, median(id)]));
  return { scores, failed: [...new Set(runs.flatMap(failedAudits))] };
}

const server = await serveBuild();
let browser;
try {
  browser = await puppeteer.launch({ channel: 'chrome', args: ['--lang=en-US'] });
  const url = `http://127.0.0.1:${server.address().port}/`;
  const results = {};
  const alerts = [];

  // One device at a time: audits running together would slow each other down.
  for (const device of Object.keys(DEVICES)) {
    // A new context has empty storage, so each device starts without boxes nor game.
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    results[device] = {};
    console.log(`\n${device}`);

    const check = async (screen, hash, title) => {
      const { scores, failed } = await measure(page, device, screen, url + hash, title);
      results[device][screen] = scores;
      alerts.push(...alertsFor(device, screen, scores));
      console.log(`  ${screen}: ${CATEGORIES.map((id) => `${id} ${scores[id]}`).join(', ')}`);
      failed.forEach((line) => console.log(`    - ${line}`));
    };

    await prepareGame(page, url);
    await check('prepare', '#/prepare', 'New game');
    await check('game', '#/game', 'Your game');
    await startGame(page, url);
    await check('play', '#/play', 'Game in progress');
    await check('home', '#/', "Aeon's End Companion");
    await check('settings', '#/settings', 'Settings');
    await check('help', '#/help', 'Help');
    await check('about', '#/about', 'About');
    await context.close();
  }

  if (updateBaseline) {
    writeFileSync(baselineFile, `${JSON.stringify(results, null, 2)}\n`);
    console.log('\nBaseline saved.');
  }
  if (busyAudits > 0) {
    console.warn(`\nThe computer stayed busy during ${busyAudits} audits: scores may be too low.`);
  }
  if (alerts.length > 0) {
    console.error(`\nALERT\n${alerts.map((line) => `  ${line}`).join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log(`\nOK: every score is at least ${FLOOR} and none went down.`);
  }
} finally {
  await browser?.close();
  server.close();
  server.closeAllConnections();
}
