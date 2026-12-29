import type { Catalog } from '@domain/catalog/Catalog';
import type { Language } from '@domain/shared/Language';
import type { LocalizedCatalogReader } from './LocalizedCatalogReader';

/** Gives the screens the boxes, cards, mages and nemeses to show, with the texts of a language. */
export class GetCatalog {
  private readonly catalog: LocalizedCatalogReader;

  constructor(catalog: LocalizedCatalogReader) {
    this.catalog = catalog;
  }

  execute(language: Language): Promise<Catalog> {
    return this.catalog.readIn(language);
  }
}
