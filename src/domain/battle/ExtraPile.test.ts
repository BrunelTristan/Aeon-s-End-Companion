import { describe, expect, it } from 'vitest';
import type { DifficultyMode } from '@domain/catalog/DifficultyMode';
import type { ExtraPileRule } from '@domain/catalog/Nemesis';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { GameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES, withDifficultyMode } from '@domain/setup/SetupChoices';
import { card, constantRandom, mage, nemesis, nemesisCard } from '../../test/catalogFixtures';
import { currentTurn } from '@domain/turn-order/TurnOrder';
import {
  drawBattleTurn,
  gainMarketCard,
  knowsBattleCards,
  putOnExtraPile,
  removeExtraPileCard,
  startBattle,
  sufferEmptyMarketPile,
  type Battle,
} from './Battle';
import { createExtraPile, fillsExtraPile } from './ExtraPile';
import { EMPTY_DECK_ATTACK } from './NemesisPlay';

const RULE: ExtraPileRule = {
  type: 'devoured',
  startsWith: 'gem',
  moreCards: { normal: 0, expert: 9 },
  emptyDamage: 2,
};
const CARDS = [
  card('Ruby', 'gem', 4),
  card('Jade', 'gem', 2),
  card('Opal', 'gem', 5),
  card('Flare', 'spell', 3),
];
const RUBY = 0;
const FLARE = 3;
const marketOf = (cards: readonly SupplyCard[]) =>
  cards.map((found) => ({
    slot: { type: found.type, cost: { kind: 'any' } } as const,
    card: found,
  }));

function battleWith(cards = CARDS, mode: DifficultyMode = 'normal'): Battle {
  const setup: GameSetup = {
    choices: withDifficultyMode(DEFAULT_SETUP_CHOICES, mode),
    nemesis: { ...nemesis('glutton', 5), extraPile: RULE },
    mages: [mage('Brama')],
    market: marketOf(cards),
  };
  return startBattle(setup, constantRandom(0));
}
const withoutPile = (): Battle => ({ ...battleWith(), extraPile: null });
const pileOf = (battle: Battle) => battle.extraPile?.cards;
const counts = (battle: Battle) => battle.market.map(({ count }) => count);
const put = (battle: Battle, index: number, end: 'last' | 'first' = 'last') =>
  putOnExtraPile(battle, { index, cardId: CARDS[index]?.id ?? '', end });
const emptied = (battle: Battle, index: number): Battle => ({
  ...battle,
  market: battle.market.map((pile, at) => (at === index ? { ...pile, count: 0 } : pile)),
});

describe('ExtraPile', () => {
  it('starts with one card of each gem pile, the most expensive one first', () => {
    const battle = battleWith();
    expect(pileOf(battle)).toEqual(['Jade', 'Ruby', 'Opal']);
    expect(counts(battle)).toEqual([6, 6, 6, 5]);
    expect(battle.market.map(({ max }) => max)).toEqual([7, 7, 7, 5]);
  });

  it('is missing for a nemesis without the rule, whose piles are full', () => {
    expect(createExtraPile(undefined, marketOf(CARDS), 'expert')).toBeNull();
    const battle = withoutPile();
    expect(put(battle, RUBY)).toBe(battle);
    expect(removeExtraPileCard(battle)).toBe(battle);
    expect(sufferEmptyMarketPile(emptied(battle, RUBY), RUBY).graveholdLife).toBe(30);
  });

  it('takes a card of the market as its last or its first one', () => {
    const last = put(battleWith(), FLARE);
    expect(pileOf(last)).toEqual(['Flare', 'Jade', 'Ruby', 'Opal']);
    expect(counts(last)).toEqual([6, 6, 6, 4]);
    expect(pileOf(put(battleWith(), FLARE, 'first'))).toEqual(['Jade', 'Ruby', 'Opal', 'Flare']);
  });

  it('takes nothing from an empty pile, which damages Gravehold instead', () => {
    const battle = battleWith();
    expect(sufferEmptyMarketPile(battle, FLARE)).toBe(battle);

    const empty = emptied(battle, FLARE);
    expect(put(empty, FLARE)).toBe(empty);
    expect(sufferEmptyMarketPile(empty, FLARE).graveholdLife).toBe(28);
  });

  it('gives its last card to a mage, and only that one', () => {
    const battle = battleWith();
    const gain = (cardId: string) =>
      gainMarketCard(battle, { seat: 0, index: null, cardId, place: 'discarded' });
    const gained = gain('Jade');
    expect(pileOf(gained)).toEqual(['Ruby', 'Opal']);
    expect(gained.mages[0]?.cards.discarded).toEqual(['Jade']);
    expect(counts(gained)).toEqual(counts(battle));
    expect(gain('Ruby')).toBe(battle);
  });

  it('loses its last card, until it is empty', () => {
    const once = removeExtraPileCard(battleWith());
    expect(pileOf(once)).toEqual(['Ruby', 'Opal']);
    const empty = removeExtraPileCard(removeExtraPileCard(once));
    expect(pileOf(empty)).toEqual([]);
    expect(removeExtraPileCard(empty)).toBe(empty);
  });

  describe('with two gems of the same cost', () => {
    /** Ruby and Jade cost the same. */
    const tied = () =>
      battleWith(CARDS.map((found) => (found.id === 'Jade' ? { ...found, cost: 4 } : found)));
    const JADE = 1;
    const OPAL = 2;
    const draw = (battle: Battle) => drawBattleTurn(battle, constantRandom(0));

    it('starts empty, and leaves the market full', () => {
      expect(pileOf(tied())).toEqual([]);
      expect(tied().extraPile?.missing.toSorted()).toEqual(['Jade', 'Opal', 'Ruby']);
      expect(counts(tied())).toEqual([7, 7, 7, 5]);
    });

    it('waits for one gem of each pile, in any order, before the first turn', () => {
      let battle = tied();
      for (const index of [OPAL, JADE]) {
        battle = put(battle, index);
        expect(draw(battle)).toBe(battle);
      }
      expect(put(battle, JADE)).toBe(battle);
      expect(put(battle, FLARE)).toBe(battle);

      const filled = put(battle, RUBY);
      expect(pileOf(filled)).toEqual(['Ruby', 'Jade', 'Opal']);
      expect(filled.extraPile?.missing).toEqual([]);
      expect(currentTurn(draw(filled).turnOrder)).not.toBeNull();
      expect(pileOf(put(filled, FLARE))).toEqual(['Flare', 'Ruby', 'Jade', 'Opal']);
    });

    it('loses no card until then, and never waits again', () => {
      const started = put(tied(), OPAL);
      const gain = { seat: 0, index: null, place: 'hand' } as const;
      expect(removeExtraPileCard(started)).toBe(started);
      expect(gainMarketCard(started, { ...gain, cardId: 'Opal' })).toBe(started);

      const filled = put(put(started, JADE), RUBY);
      const less = removeExtraPileCard(filled);
      expect(pileOf(less)).toEqual(['Jade', 'Opal']);
      expect(draw(less)).not.toBe(less);
    });
  });

  describe('in expert mode', () => {
    const draw = (battle: Battle) => drawBattleTurn(battle, constantRandom(0));
    const fill = (battle: Battle, indexes: readonly number[]) =>
      indexes.reduce((filled, index) => put(filled, index), battle);
    /** Nine cards: every spell, then gems. */
    const NINE = [3, 3, 3, 3, 3, 0, 0, 1, 2];

    it('waits for nine more cards of any pile on top of the gems: twelve in all', () => {
      const start = battleWith(CARDS, 'expert');
      expect(pileOf(start)).toEqual(['Jade', 'Ruby', 'Opal']);
      expect(draw(start)).toBe(start);

      const almost = fill(start, NINE.slice(0, -1));
      expect(pileOf(almost)).toHaveLength(11);
      expect(draw(almost)).toBe(almost);

      const filled = put(almost, 2);
      expect(pileOf(filled)).toHaveLength(12);
      expect(pileOf(filled)?.slice(-3)).toEqual(['Jade', 'Ruby', 'Opal']);
      expect(currentTurn(draw(filled).turnOrder)).not.toBeNull();
    });

    it('takes twelve cards of any pile, in any order, when two gems have the same cost', () => {
      const tied = CARDS.map((found) => (found.id === 'Jade' ? { ...found, cost: 4 } : found));
      const start = battleWith(tied, 'expert');
      expect(pileOf(start)).toEqual([]);
      expect(pileOf(put(start, FLARE))).toEqual(['Flare']);

      const almost = fill(start, [...NINE, 0, 1]);
      expect(pileOf(almost)).toHaveLength(11);
      expect(draw(almost)).toBe(almost);
      const filled = put(almost, 2);
      expect(draw(filled)).not.toBe(filled);
    });

    it('takes a card of another pile, without damage, when one is empty before the first turn', () => {
      const spent = fill(battleWith(CARDS, 'expert'), NINE.slice(0, 5));
      expect(counts(spent)[FLARE]).toBe(0);
      expect(put(spent, FLARE)).toBe(spent);
      expect(sufferEmptyMarketPile(spent, FLARE)).toBe(spent);
    });

    it('never waits again once it is filled', () => {
      const less = removeExtraPileCard(fill(battleWith(CARDS, 'expert'), NINE));
      expect(pileOf(less)).toHaveLength(11);
      expect(draw(less)).not.toBe(less);
    });
  });

  it('is known by a catalogue that has its cards', () => {
    const battle = { ...battleWith(), mages: [] };
    const catalog = { nemesisCards: [], starterCards: [], mageCards: [], cards: CARDS };
    expect(knowsBattleCards(battle, catalog)).toBe(true);
    expect(knowsBattleCards(battle, { ...catalog, cards: CARDS.slice(1) })).toBe(false);
  });

  it.each([
    ['Devour the most expensive card.', true],
    ['Unleash twice.', true],
    ['Gravehold suffers 3 damage.', false],
  ])('knows whether "%s" fills it', (text, fills) => {
    const pile = { rule: RULE, cards: [], missing: [] };
    expect(fillsExtraPile(pile, nemesisCard('any', { text: { en: text } }))).toBe(fills);
  });

  it('is filled by the attack of an empty nemesis deck, which unleashes', () => {
    const attack = { id: EMPTY_DECK_ATTACK.cardId, text: { en: '' } };
    expect(fillsExtraPile({ rule: RULE, cards: [], missing: [] }, attack)).toBe(true);
  });
});
