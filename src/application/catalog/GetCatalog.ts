import type { Catalog } from '@domain/catalog/Catalog';
import type { CatalogReader } from './CatalogReader';

/** Gives the screens the boxes, cards, mages and nemeses to show. */
export class GetCatalog {
  private readonly catalog: CatalogReader;

  constructor(catalog: CatalogReader) {
    this.catalog = catalog;
  }

  execute(): Promise<Catalog> {
    return this.catalog.read();
  }
}
