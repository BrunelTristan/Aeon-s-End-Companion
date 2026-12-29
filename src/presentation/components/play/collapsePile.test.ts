import { describe, expect, it } from 'vitest';
import type { CardInPlay } from '@domain/battle/NemesisPlay';
import { collapsePile } from './collapsePile';

const TYPES = { a: 'attack', m: 'minion', p: 'power' } as const satisfies Record<
  string,
  CardInPlay['type']
>;

/** "a" for an attack, "m" for a minion, "p" for a power. A number stands for hidden cards. */
const collapsed = (pile: string) =>
  collapsePile([...pile].map((letter) => ({ type: TYPES[letter as keyof typeof TYPES] }))).map(
    (entry) => ('card' in entry ? entry.card.type : entry.hidden),
  );

describe('collapsePile', () => {
  it('keeps the most recent card of each type, and counts the others where they are', () => {
    expect(collapsed('aaaappammmpaap')).toEqual(['attack', 3, 'power', 2, 'minion', 6]);
  });

  it('has no gap between cards that follow each other', () => {
    expect(collapsed('mpa')).toEqual(['minion', 'power', 'attack']);
  });

  it('works when types are missing', () => {
    expect(collapsed('aa')).toEqual(['attack', 1]);
    expect(collapsed('')).toEqual([]);
  });
});
