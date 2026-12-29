import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { englishCatalog, translationsOf } from '../src/infrastructure/catalog/catalogLanguages.ts';

const CATALOG = fileURLToPath(
  new URL('../src/infrastructure/catalog/data/catalog.json', import.meta.url),
);
const PREFIX = 'virtual:catalog-';

/**
 * Serves catalog.json in parts: `virtual:catalog-en` has all the data with the English texts, and
 * `virtual:catalog-de` only the German ones. The file itself keeps every language together.
 */
export const catalogByLanguage = (): Plugin => ({
  name: 'catalog-by-language',
  resolveId: (id) => (id.startsWith(PREFIX) ? `\0${id}` : undefined),
  async load(id) {
    if (!id.startsWith(`\0${PREFIX}`)) return undefined;
    this.addWatchFile(CATALOG);
    const language = id.slice(PREFIX.length + 1);
    const data: unknown = JSON.parse(await readFile(CATALOG, 'utf8'));
    const part = language === 'en' ? englishCatalog(data) : translationsOf(data, language);
    if (part === undefined) throw new Error(`No card is translated in "${language}"`);
    // Browsers read a JSON string faster than the same data written as code.
    return `export default JSON.parse(${JSON.stringify(JSON.stringify(part))});`;
  },
});
