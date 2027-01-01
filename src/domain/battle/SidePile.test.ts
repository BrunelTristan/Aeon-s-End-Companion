import { describe, expect, it } from 'vitest';
import type { DifficultyMode } from '@domain/catalog/DifficultyMode';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import {
  constantRandom,
  corruptionRule,
  nemesis,
  nemesisCard,
  testCatalog,
} from '../../test/catalogFixtures';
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
import { staysWithMages } from './SidePile';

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

function battleWith(
  sideCards: readonly NemesisCard[] = CORRUPTIONS,
  random = sameOrder,
  difficultyMode: DifficultyMode = 'normal',
): Battle {
  const choices = { ...DEFAULT_SETUP_CHOICES, difficultyMode };
  const drawn = drawGameSetup(testCatalog(), choices, mixed);
  if (!drawn.ok) throw new Error('Draw failed');
  const mask = { ...nemesis('crooked-mask', 5), sidePile: corruptionRule };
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
      const destroyed = destroyBattleMageCard(battle, { seat: 0, from, index: 0 });
      expect(cardsOf(destroyed)?.[from]).toEqual([]);
      expect(pileOf(destroyed)).toEqual(['nothingness', 'grim-sight', 'contagion']);
    },
  );

  it('does not take the other destroyed cards, nor a card that is not there', () => {
    const battle = battleWith();
    expect(pileOf(destroyBattleMageCard(battle, { seat: 0, from: 'hand', index: 0 }))).toEqual(
      pileOf(battle),
    );
    expect(destroyBattleMageCard(battle, { seat: 0, from: 'hand', index: 9 })).toBe(battle);
  });

  describe('in expert mode', () => {
    const expert = () => gain(battleWith(CORRUPTIONS, sameOrder, 'expert'), 'hand');
    const corruptionInHand = { seat: 0, from: 'hand', index: 1 } as const;

    it.each([0, 1])('puts a destroyed card on the discard pile of mage %i', (toSeat) => {
      const destroyed = destroyBattleMageCard(expert(), { ...corruptionInHand, toSeat });
      expect(cardsOf(destroyed)?.hand).toEqual(['Spark']);
      expect(cardsOf(destroyed, toSeat)?.discarded).toEqual(['contagion', 'Ruby', 'Flare']);
      expect(cardsOf(destroyed, 1 - toSeat)?.discarded).toEqual(['Ruby', 'Flare']);
      expect(pileOf(destroyed)).toEqual(['nothingness', 'grim-sight']);
    });

    it('moves a card destroyed in a discard pile to the top of it', () => {
      const start = expert();
      const discarded = ['Ruby', 'contagion'];
      const battle: Battle = {
        ...start,
        mages: start.mages.map((mage) => ({ ...mage, cards: { ...MAGE_CARDS, discarded } })),
      };
      const destruction = { seat: 0, from: 'discarded', index: 1, toSeat: 0 } as const;
      expect(cardsOf(destroyBattleMageCard(battle, destruction))?.discarded).toEqual([
        'contagion',
        'Ruby',
      ]);
    });

    it('destroys nothing until the players choose a mage of the game', () => {
      const battle = expert();
      expect(destroyBattleMageCard(battle, corruptionInHand)).toBe(battle);
      expect(destroyBattleMageCard(battle, { ...corruptionInHand, toSeat: 9 })).toBe(battle);
    });

    it('only keeps the cards of the pile', () => {
      const battle = expert();
      expect(staysWithMages(battle.sidePile, 'contagion')).toBe(true);
      expect(staysWithMages(battle.sidePile, 'Spark')).toBe(false);
      expect(staysWithMages(battleWith().sidePile, 'contagion')).toBe(false);
      expect(staysWithMages(null, 'contagion')).toBe(false);
      const destroyed = destroyBattleMageCard(battle, { seat: 0, from: 'hand', index: 0 });
      expect(cardsOf(destroyed)).toEqual({ ...MAGE_CARDS, hand: ['contagion'] });
    });
  });

  it('takes its cards back in a game kept from before this rule', () => {
    const battle = gain(battleWith(), 'hand');
    const { sidePile } = battle;
    const older = { ...battle, sidePile: sidePile && { ...sidePile, destroyedTo: undefined } };
    const destroyed = destroyBattleMageCard(older, { seat: 0, from: 'hand', index: 1 });
    expect(pileOf(destroyed)).toEqual(['nothingness', 'grim-sight', 'contagion']);
  });

  it('deals 2 damage to Gravehold instead of a card, only once it is empty', () => {
    const battle = battleWith([corruption('contagion')]);
    expect(sufferEmptySidePile(battle)).toBe(battle);

    const empty = gain(battle, 'deck');
    expect(pileOf(empty)).toEqual([]);
    expect(gain(empty, 'deck')).toBe(empty);
    expect(sufferEmptySidePile(sufferEmptySidePile(empty)).graveholdLife).toBe(26);

    const refilled = destroyBattleMageCard(drawBattleMageCard(empty, 0), {
      seat: 0,
      from: 'hand',
      index: 1,
    });
    expect(pileOf(refilled)).toEqual(['contagion']);
    expect(sufferEmptySidePile(refilled)).toBe(refilled);
  });

  it('is known by a catalogue that has its cards', () => {
    const battle = { ...battleWith(), mages: [] };
    expect(knowsBattleCards(battle, testCatalog({ nemesisCards: CORRUPTIONS }))).toBe(true);
    expect(knowsBattleCards(battle, testCatalog({ nemesisCards: [] }))).toBe(false);
  });
});
