// Builds assets/app-icon.png, the master image for every app icon, from two pieces of
// Aeon's End artwork hosted on the community wiki: an opened breach token and the aether symbol.
// The artwork belongs to its rights holders (see the Credits section of README.md).
//
// It then runs @vite-pwa/assets-generator (configured in pwa-assets.config.ts) to derive every
// icon size, and moves those files into public/.
//
// Usage: npm run build-app-icon   (then commit assets/app-icon.png and the icons in public/)
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = join(root, 'node_modules', '.cache', 'app-icon');
const output = join(root, 'assets', 'app-icon.png');
const generatorCli = join(root, 'node_modules', '@vite-pwa', 'assets-generator', 'dist', 'cli.mjs');

// Files produced by the preset in pwa-assets.config.ts, written next to the master image.
const GENERATED = [
  'favicon.ico',
  'pwa-64x64.png',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'maskable-icon-512x512.png',
  'apple-touch-icon-180x180.png',
];

const SOURCES = {
  breach: 'https://aeonsend.wiki.gg/images/Breach_I_Legacy.jpg',
  aether: 'https://aeonsend.wiki.gg/images/Aether.png',
};

const SIZE = 1024;
// Portal radius: with its ring, the portal stays inside the 80 % safe zone of Android maskable icons.
const RADIUS = 360;
const GLYPH = 470;

async function download(name, url) {
  const file = join(cacheDir, `${name}${url.slice(url.lastIndexOf('.'))}`);
  try {
    return await readFile(file);
  } catch {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    await mkdir(cacheDir, { recursive: true });
    await writeFile(file, bytes);
    return bytes;
  }
}

const svg = (width, height, body) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`,
  );

async function buildPortal(breachImage) {
  const diameter = RADIUS * 2;
  // Centre of the swirl, away from the numeral at the top and the label at the bottom of the token.
  const vortex = await sharp(breachImage)
    .extract({ left: 480, top: 510, width: 740, height: 740 })
    .resize(diameter, diameter)
    .modulate({ saturation: 1.15 })
    .png()
    .toBuffer();

  const softDisc = svg(
    diameter,
    diameter,
    `<defs><radialGradient id="g"><stop offset="0.93" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
     <circle cx="${RADIUS}" cy="${RADIUS}" r="${RADIUS}" fill="url(#g)"/>`,
  );
  const disc = await sharp(vortex)
    .composite([{ input: softDisc, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const centre = SIZE / 2;
  const background = svg(
    SIZE,
    SIZE,
    `<defs>
       <radialGradient id="bg" r="70%"><stop offset="0" stop-color="#3b1d6e"/><stop offset="1" stop-color="#0b0618"/></radialGradient>
       <radialGradient id="glow"><stop offset="0.6" stop-color="#f59e0b" stop-opacity="0.55"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
     </defs>
     <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>
     <circle cx="${centre}" cy="${centre}" r="${RADIUS + 90}" fill="url(#glow)"/>
     <circle cx="${centre}" cy="${centre}" r="${RADIUS + 14}" fill="#2a160a"/>`,
  );
  const ring = svg(
    SIZE,
    SIZE,
    `<circle cx="${centre}" cy="${centre}" r="${RADIUS + 6}" fill="none" stroke="#c98a2b" stroke-width="12"/>`,
  );

  return sharp(background)
    .composite([{ input: disc, left: centre - RADIUS, top: centre - RADIUS }, { input: ring }])
    .png()
    .toBuffer();
}

async function buildGlyph(aetherImage) {
  // The symbol is white on a black disc: keep the white strokes as a smooth alpha mask.
  const mask = await sharp(aetherImage)
    .flatten({ background: '#000' })
    .resize(GLYPH, GLYPH, { fit: 'contain', background: '#000' })
    .greyscale()
    .linear(4.25, -425) // 100 → transparent, 160 → opaque, anti-aliased in between
    .raw()
    .toBuffer();
  return sharp({ create: { width: GLYPH, height: GLYPH, channels: 3, background: '#24104f' } })
    .joinChannel(mask, { raw: { width: GLYPH, height: GLYPH, channels: 1 } })
    .png()
    .toBuffer();
}

const [breach, aether] = await Promise.all([
  download('breach', SOURCES.breach),
  download('aether', SOURCES.aether),
]);
const offset = (SIZE - GLYPH) / 2;
await mkdir(dirname(output), { recursive: true });
await sharp(await buildPortal(breach))
  .composite([{ input: await buildGlyph(aether), left: offset, top: offset }])
  .png({ compressionLevel: 9 })
  .toFile(output);
console.log(`Master icon written to ${output}`);

execFileSync(process.execPath, [generatorCli], {
  cwd: root,
  stdio: ['ignore', 'ignore', 'inherit'],
});
for (const name of GENERATED) {
  await rename(join(dirname(output), name), join(root, 'public', name));
}
console.log(`Icons written to ${join(root, 'public')}: ${GENERATED.join(', ')}`);
