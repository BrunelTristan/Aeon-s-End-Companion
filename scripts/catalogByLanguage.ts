import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { runnerImport, type Plugin, type ResolvedConfig } from 'vite';
import { englishCatalog, translationsOf } from '../src/infrastructure/catalog/catalogLanguages.ts';

const pathOf = (file: string) =>
  fileURLToPath(new URL(`../src/infrastructure/catalog/${file}`, import.meta.url));
const CATALOG = pathOf('data/catalog.json');
const SCHEMA = pathOf('catalogSchema.ts');
const PREFIX = 'virtual:catalog-';

/** What this plugin needs of catalogSchema.ts. */
interface CatalogSchema {
  readonly parseCatalog: (data: unknown) => unknown;
}

/**
 * Serves catalog.json in parts: `virtual:catalog-en` has all the data with the English texts, and
 * `virtual:catalog-de` only the German ones. The file itself keeps every language together.
 *
 * The catalogue is checked here, and an invalid one stops the build: the app does not check it again,
 * which would make each start slower and add Zod to what the players download.
 */
export const catalogByLanguage = (): Plugin => {
  let alias: ResolvedConfig['resolve']['alias'];
  let schema: Promise<CatalogSchema> | undefined;

  /** Loads the schema through Vite, which knows the import aliases of src/. */
  const loadSchema = async (): Promise<CatalogSchema> => {
    const config = { configFile: false, logLevel: 'error', resolve: { alias } } as const;
    return (await runnerImport<CatalogSchema>(SCHEMA, config)).module;
  };

  return {
    name: 'catalog-by-language',
    configResolved(config) {
      alias = config.resolve.alias;
    },
    // The dev server stays up while the schema, or a file that it imports, changes: load it again.
    watchChange() {
      schema = undefined;
    },
    resolveId: (id) => (id.startsWith(PREFIX) ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return undefined;
      this.addWatchFile(CATALOG);
      this.addWatchFile(SCHEMA);
      const language = id.slice(PREFIX.length + 1);
      schema ??= loadSchema();
      const { parseCatalog } = await schema;
      const data = parseCatalog(JSON.parse(await readFile(CATALOG, 'utf8')));
      const part = language === 'en' ? englishCatalog(data) : translationsOf(data, language);
      if (part === undefined) throw new Error(`No card is translated in "${language}"`);
      // Browsers read a JSON string faster than the same data written as code.
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(part))});`;
    },
  };
};
