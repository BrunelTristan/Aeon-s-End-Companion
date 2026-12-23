import { describe, expect, it } from 'vitest';
import { card } from '../../test/catalogFixtures';
import { withoutBanned } from './bannedCards';

describe('withoutBanned', () => {
  it('leaves out banned cards', () => {
    const cards = [card('jade', 'gem', 2), card('opal', 'gem', 5)];
    expect(withoutBanned(cards, new Set(['opal'])).map(({ id }) => id)).toEqual(['jade']);
    expect(withoutBanned(cards, new Set())).toEqual(cards);
  });
});
