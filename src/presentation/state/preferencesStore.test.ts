import { afterEach, describe, expect, it } from 'vitest';
import { localeFor, usePreferencesStore } from './preferencesStore';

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

describe('preferences kept on the device', () => {
  const initial = usePreferencesStore.getInitialState();
  afterEach(() => usePreferencesStore.setState(initial));

  const reload = async (raw: string) => {
    localStorage.setItem('aec-preferences', raw);
    await usePreferencesStore.persist.rehydrate();
    return usePreferencesStore.getState();
  };

  it('come back', async () => {
    const state = { locale: 'ja', mageCards: false, nemesisCards: false };
    expect(await reload(JSON.stringify({ state, version: 1 }))).toMatchObject(state);
  });

  it.each([
    ['a language that the app does not have', '{"state":{"locale":"xx"},"version":1}'],
    ['values of another type', '{"state":{"locale":4,"mageCards":"no"},"version":1}'],
    ['nothing', '{"state":null,"version":1}'],
  ])('are the ones of the first launch instead of %s', async (_, raw) => {
    const { locale, mageCards, nemesisCards } = initial;
    expect(await reload(raw)).toMatchObject({ locale, mageCards, nemesisCards });
  });
});
