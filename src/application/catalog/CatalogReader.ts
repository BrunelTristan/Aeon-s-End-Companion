import type { Catalog } from '@domain/catalog/Catalog';

/** Gives access to the card catalogue bundled with the app. */
export interface CatalogReader {
  read(): Promise<Catalog>;
}
