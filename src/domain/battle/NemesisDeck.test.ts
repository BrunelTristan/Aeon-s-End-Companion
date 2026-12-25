import { describe, expect, it } from 'vitest';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { PlayerCount } from '@domain/setup/SetupChoices';
import { constantRandom, nemesisCard, sequenceRandom } from '../../test/catalogFixtures';
import { buildNemesisDecks, type NemesisDeck } from './NemesisDeck';

const TIERS = [1, 2, 3] as const;
const random = sequenceRandom(0.1, 0.7, 0.4, 0.9, 0.2);

const cards = (prefix: string, perTier: number, overrides: Partial<NemesisCard> = {}) =>
  TIERS.flatMap((tier) =>
    Array.from({ length: perTier }, (_, n) =>
      nemesisCard(`${prefix}-${String(tier)}-${String(n)}`, { tier, ...overrides }),
    ),
  );

const own = cards('own', 3, { nemesisId: 'rageborne' });
const basics = cards('basic', 9);

const build = (...args: Parameters<typeof buildNemesisDecks>): readonly NemesisDeck[] => {
  const decks = buildNemesisDecks(...args);
  if (!decks.ok) throw new Error('No deck');
  return decks.value;
};

const buildOne = (...args: Parameters<typeof buildNemesisDecks>): readonly NemesisCard[] => {
  const [deck, ...others] = build(...args);
  if (!deck || others.length > 0) throw new Error('Not a single deck');
  return deck.cards;
};

const perTier = (deck: readonly NemesisCard[]) =>
  TIERS.map((tier) => deck.filter((card) => card.tier === tier).length);

describe('buildNemesisDecks', () => {
  it.each<[PlayerCount, number[]]>([
    [1, [1, 3, 7]],
    [2, [3, 5, 7]],
    [3, [5, 6, 7]],
    [4, [8, 7, 7]],
  ])('adds the basic cards of a %i-player game to the 9 own cards', (playerCount, expected) => {
    const deck = buildOne(own, basics, playerCount, random);
    expect(perTier(deck.filter(({ nemesisId }) => nemesisId === undefined))).toEqual(expected);
    expect(perTier(deck.filter(({ nemesisId }) => nemesisId !== undefined))).toEqual([3, 3, 3]);
    expect(new Set(deck).size).toBe(deck.length);
  });

  it('stacks the tiers in order, own and basic cards mixed in each', () => {
    const deck = buildOne(own, basics, 4, random);
    const tiers = deck.map(({ tier }) => tier);
    expect(tiers).toEqual([...tiers].sort());
    const tierOne = deck.slice(0, 11).map(({ nemesisId }) => nemesisId !== undefined);
    expect(tierOne.slice(0, 3)).not.toEqual([true, true, true]);
    expect(tierOne.slice(-3)).not.toEqual([true, true, true]);
  });

  it('depends on the random source', () => {
    const ids = (value: number) =>
      buildOne(own, basics, 2, constantRandom(value)).map(({ id }) => id);
    expect(ids(0)).not.toEqual(ids(0.999));
    expect(ids(0)).toEqual(ids(0));
  });

  it('leaves the side cards out', () => {
    const side = nemesisCard('strike', { tier: 0, type: 'strike', nemesisId: 'rageborne' });
    expect(buildOne([side, ...own], basics, 1, random)).not.toContain(side);
  });

  it('uses 3 own cards per tier for a nemesis that has more', () => {
    const extra = cards('extra', 7, { nemesisId: 'mist-revealed' });
    expect(perTier(buildOne(extra, [...basics], 1, random))).toEqual([4, 6, 10]);
  });

  it('fails when the players own too few basic cards', () => {
    expect(buildNemesisDecks(own, cards('basic', 7), 4, random)).toEqual({
      ok: false,
      error: { reason: 'not-enough-basic-cards', tier: 1, needed: 8, available: 7 },
    });
  });

  it.each<[PlayerCount, number[]]>([
    [1, [2, 3, 5]],
    [2, [3, 4, 5]],
    [3, [4, 5, 5]],
    [4, [5, 5, 5]],
  ])('builds two decks without basic cards for %i players', (playerCount, expected) => {
    const myth = cards('myth', 5, { nemesisId: 'paradox', half: 'myth' });
    const bone = cards('bone', 5, { nemesisId: 'paradox', half: 'bone' });
    const decks = build([...myth, ...bone], basics, playerCount, random);
    expect(decks.map(({ half }) => half)).toEqual(['myth', 'bone']);
    for (const deck of decks) {
      expect(perTier(deck.cards)).toEqual(expected);
      expect(deck.cards.every(({ half }) => half === deck.half)).toBe(true);
      const tiers = deck.cards.map(({ tier }) => tier);
      expect(tiers).toEqual([...tiers].sort());
    }
  });
});
