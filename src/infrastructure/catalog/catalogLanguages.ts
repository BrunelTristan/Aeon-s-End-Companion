/**
 * Cuts the catalogue file by language, so that a device only waits for the texts it shows, and puts
 * the parts back together. The cut happens at build time (scripts/catalogByLanguage.ts).
 */

/** A text of the catalogue file: `{ "en": "…", "fr": "…" }`. */
type FileText = Record<string, unknown>;

const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

const isText = (value: object): value is FileText => 'en' in value;

const mapValues = (value: object, change: (child: unknown, key: string) => unknown): object =>
  Array.isArray(value)
    ? value.map((child: unknown, index) => change(child, String(index)))
    : Object.fromEntries(Object.entries(value).map(([key, child]) => [key, change(child, key)]));

/** The whole catalogue, with its texts in English only. */
export function englishCatalog(data: unknown): unknown {
  if (!isObject(data)) return data;
  if (isText(data)) return { en: data.en };
  return mapValues(data, englishCatalog);
}

/**
 * The texts of one language alone, at the same place as in the catalogue: a list becomes an object
 * by position, which leaves out what is not translated. undefined when nothing is.
 */
export function translationsOf(data: unknown, language: string): unknown {
  if (!isObject(data)) return undefined;
  if (isText(data)) return data[language];
  const translated = Object.entries(data)
    .map(([key, child]) => [key, translationsOf(child, language)] as const)
    .filter(([, child]) => child !== undefined);
  return translated.length > 0 ? Object.fromEntries(translated) : undefined;
}

/** A copy of the catalogue with the texts of one more language, as cut by `translationsOf`. */
export function addTranslations(data: unknown, language: string, translations: unknown): unknown {
  if (translations === undefined || !isObject(data)) return data;
  if (isText(data)) return { ...data, [language]: translations };
  const byKey = new Map(isObject(translations) ? Object.entries(translations) : []);
  return mapValues(data, (child, key) => addTranslations(child, language, byKey.get(key)));
}
