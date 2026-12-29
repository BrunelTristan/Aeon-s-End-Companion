import { describe, expect, it } from 'vitest';
import { localize } from './Language';

describe('localize', () => {
  it('returns the translation when it exists', () => {
    expect(localize({ en: 'Jade', fr: 'Jade verte' }, 'fr')).toBe('Jade verte');
  });

  it('uses only the requested language', () => {
    const jade = { en: 'Jade', de: 'Jade (DE)', pl: 'Jadeit', ja: '翡翠' };
    expect(localize(jade, 'pl')).toBe('Jadeit');
    expect(localize(jade, 'ja')).toBe('翡翠');
    expect(localize(jade, 'fr')).toBe('Jade');
  });

  it('falls back to English when the translation is missing', () => {
    expect(localize({ en: 'Jade' }, 'fr')).toBe('Jade');
  });

  it('returns English for English', () => {
    expect(localize({ en: 'Jade', fr: 'Jade verte' }, 'en')).toBe('Jade');
  });
});
