import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { Catalog } from '@domain/catalog/Catalog';
import { parseCatalog } from './catalogSchema';

/** Loads the raw catalogue data. */
export type CatalogLoader = () => Promise<unknown>;

/**
 * The catalogue bundled with the app, the only source of card data (edited by hand). The dynamic import puts the
 * JSON in its own chunk, so it is downloaded when first needed (and precached for offline use).
 */
const loadBundledCatalog: CatalogLoader = async () => (await import('./data/catalog.json')).default;

/** Reads the bundled JSON catalogue, validated with Zod. The result is cached; a failed load can be retried. */
export class JsonCatalogRepository implements CatalogReader {
  private readonly load: CatalogLoader;
  private catalog: Promise<Catalog> | undefined;

  constructor(load: CatalogLoader = loadBundledCatalog) {
    this.load = load;
  }

  read(): Promise<Catalog> {
    this.catalog ??= this.load()
      .then(parseCatalog)
      .catch((error: unknown) => {
        this.catalog = undefined;
        throw error;
      });
    return this.catalog;
  }
}
