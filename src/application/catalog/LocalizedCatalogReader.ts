import type { Catalog } from '@domain/catalog/Catalog';
import type { Language } from '@domain/shared/Language';

/** Gives access to the card texts of a language, which are only loaded when asked for. */
export interface LocalizedCatalogReader {
  /**
   * The catalogue with the texts of this language, where they exist, besides English. From then on,
   * the `CatalogReader` over the same data gives them too.
   */
  readIn(language: Language): Promise<Catalog>;
}
