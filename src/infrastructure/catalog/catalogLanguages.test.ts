import { describe, expect, it } from 'vitest';
import { addTranslations, englishCatalog, translationsOf } from './catalogLanguages';
import catalogFile from './data/catalog.json';

const file = {
  cards: [
    { id: 'jade', cost: 2, name: { en: 'Jade', fr: 'Jade (fr)' }, text: { en: 'Gain 2 Æ.' } },
    { id: 'spark', cost: 0, name: { en: 'Spark', de: 'Funke' }, text: { en: '', de: 'Text' } },
  ],
  nemeses: [{ id: 'queen', health: 60, token: { start: [1, 2], name: { en: 'Husks' } } }],
};

describe('the catalogue cut by language', () => {
  it('keeps everything but the translations in the English part', () => {
    expect(englishCatalog(file)).toEqual({
      cards: [
        { id: 'jade', cost: 2, name: { en: 'Jade' }, text: { en: 'Gain 2 Æ.' } },
        { id: 'spark', cost: 0, name: { en: 'Spark' }, text: { en: '' } },
      ],
      nemeses: file.nemeses,
    });
  });

  it('keeps only the translated texts in the part of a language', () => {
    expect(translationsOf(file, 'de')).toEqual({
      cards: { 1: { name: 'Funke', text: 'Text' } },
    });
    expect(translationsOf(file, 'pl')).toBeUndefined();
  });

  it('adds a language without changing the catalogue it is given', () => {
    const english = englishCatalog(file);
    const german = addTranslations(english, 'de', translationsOf(file, 'de'));
    expect(german).toMatchObject({
      cards: [{ id: 'jade' }, { name: { en: 'Spark', de: 'Funke' } }],
    });
    expect(english).toEqual(englishCatalog(file));
    expect(addTranslations(english, 'pl', undefined)).toBe(english);
  });

  it('gives back the whole catalogue once every language is added', () => {
    const whole = ['fr', 'de', 'pl', 'ja'].reduce<unknown>(
      (data, language) => addTranslations(data, language, translationsOf(catalogFile, language)),
      englishCatalog(catalogFile),
    );
    expect(whole).toEqual(catalogFile);
  });
});
