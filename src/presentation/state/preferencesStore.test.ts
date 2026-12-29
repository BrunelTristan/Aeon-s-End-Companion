import { describe, expect, it } from 'vitest';
import { localeFor } from './preferencesStore';

describe('localeFor', () => {
  it.each([
    ['fr-CA', 'fr'],
    ['de-AT', 'de'],
    ['pl', 'pl'],
    ['ja-JP', 'ja'],
    ['EN-gb', 'en'],
  ])('starts a browser in %s in %s', (browserLanguage, locale) => {
    expect(localeFor(browserLanguage)).toBe(locale);
  });

  it('starts in English when the language is not translated', () => {
    expect(localeFor('it-IT')).toBe('en');
    expect(localeFor('fry')).toBe('en');
    expect(localeFor('')).toBe('en');
  });
});
