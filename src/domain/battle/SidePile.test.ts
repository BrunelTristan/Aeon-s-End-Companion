import { describe, expect, it } from 'vitest';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { constantRandom, nemesis, nemesisCard, testCatalog } from '../../test/catalogFixtures';
import {
  destroyBattleMageCard,
  drawBattleMageCard,
  gainSideCard,
  knowsBattleCards,
  startBattle,
  sufferEmptySidePile,
  type Battle,
  type SideGainPlace,
} from './Battle';
import type { MageCards } from './MageCards';

/** Takes the first card at each step of a shuffle, which then changes the order. */
const mixed = constantRandom(0);
const sameOrder = constantRandom(0.999);
const corruption = (id: string): NemesisCard => nemesisCard(id, { type: 'corruption', tier: 0 });
const CORRUPTIONS = ['contagion', 'nothingness', 'grim-sight'].map(corruption);
const MAGE_CARDS: MageCards = {
  hand: ['Spark'],
  deck: ['Jade', 'Opal'],
  discarded: ['Ruby', 'Flare'],
  prepped: [],
};

function battleWith(sideCards: readonly NemesisCard[] = CORRUPTIONS, random = sameOrder): Battle {
  const drawn = drawGameSetup(testCatalog(), DEFAULT_SETUP_CHOICES, mixed);
  if (!drawn.ok) throw new Error('Draw failed');
  const mask = {
    ...nemesis('crooked-mask', 5),
    sidePile: { type: 'corruption' as const, emptyDamage: 2 },
  };
  const battle = startBattle({ ...drawn.value, nemesis: mask }, random, null, sideCards);
  return { ...battle, mages: battle.mages.map((mage) => ({ ...mage, cards: MAGE_CARDS })) };
}
const gain = (battle: Battle, place: SideGainPlace, random = sameOrder) =>
  gainSideCard(battle, { seat: 0, place }, random);
const cardsOf = (battle: Battle, seat = 0) => battle.mages[seat]?.cards;
const pileOf = (battle: Battle) => battle.sidePile?.cards;

describe('SidePile', () => {
  it('is shuffled when the game starts, with the cards of its type only', () => {
    const battle = battleWith([...CORRUPTIONS, nemesisCard('raze', { type: 'strike' })], mixed);
    expect(pileOf(battle)).toEqual(['nothingness', 'grim-sight', 'contagion']);
    expect(battle.sideDeck).toBeNull();
  });

  it('is missing without a rule or without cards', () => {
    expect(battleWith([]).sidePile).toBeNull();
    const drawn = drawGameSetup(testCatalog(), DEFAULT_SETUP_CHOICES, mixed);
    if (!drawn.ok) throw new Error('Draw failed');
    const battle = startBattle(drawn.value, mixed, null, CORRUPTIONS);
    expect(battle.sidePile).toBeNull();
    expect(gain(battle, 'deck')).toBe(battle);
    expect(sufferEmptySidePile(battle)).toBe(battle);
  });

  it('gives its next card on top of the deck of one mage, in order', () => {
    const twice = gain(gain(battleWith(), 'deck'), 'deck');
    expect(cardsOf(twice)).toEqual({
      ...MAGE_CARDS,
      deck: ['nothingness', 'contagion', 'Jade', 'Opal'],
    });
    expect(cardsOf(twice, 1)).toEqual(MAGE_CARDS);
    expect(pileOf(twice)).toEqual(['grim-sight']);
  });

  it('gives a card in hand', () => {
    expect(cardsOf(gain(battleWith(), 'hand'))).toEqual({
      ...MAGE_CARDS,
      hand: ['Spark', 'contagion'],
    });
  });

  it('shuffles the card, the deck and the discard pile together', () => {
    const cards = cardsOf(gain(battleWith(), 'shuffled', mixed));
    expect(cards).toEqual({
      ...MAGE_CARDS,
      deck: ['Jade', 'Opal', 'Ruby', 'Flare', 'contagion'],
      discarded: [],
    });
  });

  it.each(['hand', 'deck', 'discarded'] as const)(
    'takes a card destroyed in the %s back at its bottom, without a shuffle',
    (from) => {
      const start = gain(battleWith(), 'hand');
      const battle: Battle = {
        ...start,
        mages: start.mages.map((mage) => ({
          ...mage,
          cards: { ...MAGE_CARDS, [from]: ['contagion'] },
        })),
      };
      const destroyed = destroyBattleMageCard(battle, 0, from, 0);
      expect(cardsOf(destroyed)?.[from]).toEqual([]);
      expect(pileOf(destroyed)).toEqual(['nothingness', 'grim-sight', 'contagion']);
    },
  );

  it('does not take the other destroyed cards, nor a card that is not there', () => {
    const battle = battleWith();
    expect(pileOf(destroyBattleMageCard(battle, 0, 'hand', 0))).toEqual(pileOf(battle));
    expect(destroyBattleMageCard(battle, 0, 'hand', 9)).toBe(battle);
  });

  it('deals 2 damage to Gravehold instead of a card, only once it is empty', () => {
    const battle = battleWith([corruption('contagion')]);
    expect(sufferEmptySidePile(battle)).toBe(battle);

    const empty = gain(battle, 'deck');
    expect(pileOf(empty)).toEqual([]);
    expect(gain(empty, 'deck')).toBe(empty);
    expect(sufferEmptySidePile(sufferEmptySidePile(empty)).graveholdLife).toBe(26);

    const refilled = destroyBattleMageCard(drawBattleMageCard(empty, 0), 0, 'hand', 1);
    expect(pileOf(refilled)).toEqual(['contagion']);
    expect(sufferEmptySidePile(refilled)).toBe(refilled);
  });

  it('is known by a catalogue that has its cards', () => {
    const battle = { ...battleWith(), mages: [] };
    expect(knowsBattleCards(battle, testCatalog({ nemesisCards: CORRUPTIONS }))).toBe(true);
    expect(knowsBattleCards(battle, testCatalog({ nemesisCards: [] }))).toBe(false);
  });
});
