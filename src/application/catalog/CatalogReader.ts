import type { Catalog } from '@domain/catalog/Catalog';

/** Gives access to the card catalogue bundled with the app, in the languages loaded so far. */
export interface CatalogReader {
  read(): Promise<Catalog>;
}
