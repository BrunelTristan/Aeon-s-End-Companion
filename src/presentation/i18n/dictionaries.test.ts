import { describe, expect, it } from 'vitest';
import { de } from './de';
import { en } from './en';
import { fr } from './fr';
import { ja } from './ja';
import { pl } from './pl';

/** Every text of a dictionary, with its path, e.g. ["home.game", "{nemesis} · {players} players"]. */
const textsOf = (value: unknown, path = ''): [string, string][] =>
  typeof value === 'string'
    ? [[path, value]]
    : Object.entries(value as object).flatMap(([key, child]) =>
        textsOf(child, path ? `${path}.${key}` : key),
      );

const placeholdersOf = (text: string): string[] =>
  [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();

/** The type and its plural say the same thing: a language may use either. */
const EITHER = new Set(['failure.notEnoughCards']);

describe.each(Object.entries({ fr, de, pl, ja }))('dictionary %s', (_, dictionary) => {
  const translated = new Map(textsOf(dictionary));

  it('has a text for every English one, and no other', () => {
    expect([...translated.keys()]).toEqual(textsOf(en).map(([path]) => path));
    expect([...translated].filter(([, text]) => text.trim() === '')).toEqual([]);
  });

  it('keeps the placeholders of the English texts', () => {
    for (const [path, text] of textsOf(en)) {
      if (EITHER.has(path)) continue;
      expect(placeholdersOf(translated.get(path) ?? ''), path).toEqual(placeholdersOf(text));
    }
  });
});
