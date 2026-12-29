/** Languages that card data and the interface are available in. English is the reference. */
export const LANGUAGES = ['en', 'fr', 'de', 'pl', 'ja'] as const;
export type Language = (typeof LANGUAGES)[number];

/** A text in English, with optional translations. */
export type LocalizedText = { readonly en: string } & {
  readonly [L in Exclude<Language, 'en'>]?: string;
};

/** Returns the text in the requested language, falling back to English when no translation exists. */
export function localize(text: LocalizedText, language: Language): string {
  return text[language] ?? text.en;
}
