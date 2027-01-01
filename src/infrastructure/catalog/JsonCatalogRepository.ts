import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { LocalizedCatalogReader } from '@application/catalog/LocalizedCatalogReader';
import type { Catalog } from '@domain/catalog/Catalog';
import type { Language } from '@domain/shared/Language';
import { addTranslations } from './catalogLanguages';

/** Loads one part of the raw data: the whole catalogue in English, or the texts of another language. */
export type CatalogLoader = (language: Language) => Promise<unknown>;

/**
 * The catalogue bundled with the app, checked and cut by language when the app is built
 * (scripts/catalogByLanguage.ts).
 * Each dynamic import is a separate file, downloaded when first needed (and precached for offline use).
 */
const PARTS: Record<Language, () => Promise<{ default: unknown }>> = {
  en: () => import('virtual:catalog-en'),
  fr: () => import('virtual:catalog-fr'),
  de: () => import('virtual:catalog-de'),
  pl: () => import('virtual:catalog-pl'),
  ja: () => import('virtual:catalog-ja'),
};

const loadBundledCatalog: CatalogLoader = async (language) => (await PARTS[language]()).default;

/**
 * Reads the bundled catalogue: English, plus the languages asked for so far.
 * Each part is loaded once; a failed load can be retried.
 */
export class JsonCatalogRepository implements CatalogReader, LocalizedCatalogReader {
  private readonly load: CatalogLoader;
  private readonly parts = new Map<Language, Promise<unknown>>();
  private readonly languages = new Set<Language>(['en']);
  private catalog: Promise<Catalog> | undefined;

  constructor(load: CatalogLoader = loadBundledCatalog) {
    this.load = load;
  }

  read(): Promise<Catalog> {
    this.catalog ??= this.assemble([...this.languages]).catch((error: unknown) => {
      this.catalog = undefined;
      throw error;
    });
    return this.catalog;
  }

  async readIn(language: Language): Promise<Catalog> {
    if (!this.languages.has(language)) {
      // Loaded together, not one after the other.
      await Promise.all([this.part('en'), this.part(language)]);
      if (!this.languages.has(language)) {
        this.languages.add(language);
        this.catalog = undefined;
      }
    }
    return this.read();
  }

  private part(language: Language): Promise<unknown> {
    let part = this.parts.get(language);
    if (!part) {
      part = this.load(language).catch((error: unknown) => {
        this.parts.delete(language);
        throw error;
      });
      this.parts.set(language, part);
    }
    return part;
  }

  private async assemble(languages: readonly Language[]): Promise<Catalog> {
    const parts = await Promise.all(
      languages.map(async (language) => [language, await this.part(language)] as const),
    );
    const data = parts.reduce<unknown>(
      (found, [language, part]) =>
        language === 'en' ? part : addTranslations(found, language, part),
      undefined,
    );
    // The build checked it with catalogSchema.ts, and stops when it is invalid.
    return data as Catalog;
  }
}
