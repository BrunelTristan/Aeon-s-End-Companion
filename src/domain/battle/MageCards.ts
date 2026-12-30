import type { Mage } from '@domain/catalog/Mage';
import type { RandomSource } from '@domain/shared/RandomSource';
import { shuffle } from '@domain/shared/shuffle';

/** The players draw until they have this many cards at the end of their turn. */
export const HAND_SIZE = 5;

/** No card effect looks further into the deck of a mage. */
export const MAX_LOOKED_AT = 4;

export interface PreppedSpell {
  readonly cardId: string;
  /** The breach that holds it, 0 for breach I; or both, when the spell touches two. */
  readonly breaches: readonly [number] | readonly [number, number];
}

/**
 * The cards of a mage, by id. The same id is there several times when the mage has several copies.
 * The players know and choose their order: nothing shuffles them, unless a card says so.
 */
export interface MageCards {
  readonly hand: readonly string[];
  /** The next card first. */
  readonly deck: readonly string[];
  /** The most recent card first. */
  readonly discarded: readonly string[];
  /** The oldest first. A breach can hold several. */
  readonly prepped: readonly PreppedSpell[];
}

/**
 * What the players do with one card: `discard` a card in hand, `takeBack` a discarded one, or
 * `discardFromDeck` a card of the deck that they looked at.
 */
export type MageCardMove = 'discard' | 'takeBack' | 'discardFromDeck';

/** Where the players can destroy a card. In the deck, 0 is the place of the next card. */
export type DestroyZone = 'hand' | 'deck' | 'discarded';

const MOVES: Readonly<
  Record<MageCardMove, { readonly from: DestroyZone; readonly to: 'hand' | 'discarded' }>
> = {
  discard: { from: 'hand', to: 'discarded' },
  takeBack: { from: 'discarded', to: 'hand' },
  discardFromDeck: { from: 'deck', to: 'discarded' },
};

/** Where a gained card can go. Nearly always the discard pile, unless a card says otherwise. */
export const GAIN_PLACES = ['discarded', 'deck', 'hand'] as const;
export type GainPlace = (typeof GAIN_PLACES)[number];

export const startMageCards = ({
  startingHand,
  startingDeck,
}: Pick<Mage, 'startingHand' | 'startingDeck'>): MageCards => ({
  hand: startingHand,
  deck: startingDeck,
  discarded: [],
  prepped: [],
});

/** The card that a move takes, given its place in the zone it comes from. */
export const movedCard = (
  cards: MageCards,
  move: MageCardMove,
  index: number,
): string | undefined => cards[MOVES[move].from][index];

const without = (pile: readonly string[], index: number): readonly string[] =>
  pile.filter((_, at) => at !== index);

/** Changes nothing when there is no card at this place. */
export function moveMageCard(cards: MageCards, move: MageCardMove, index: number): MageCards {
  const cardId = movedCard(cards, move, index);
  if (cardId === undefined) return cards;
  const { from, to } = MOVES[move];
  return {
    ...cards,
    [from]: without(cards[from], index),
    [to]: to === 'discarded' ? [cardId, ...cards[to]] : [...cards[to], cardId],
  };
}

/**
 * Preps a card in hand to a breach, or over two of them. No rule limits it: the players know which
 * breaches can take a spell. Changes nothing without such a card.
 *
 * @param breaches 0 for breach I
 */
export function prepSpell(
  cards: MageCards,
  index: number,
  breaches: PreppedSpell['breaches'],
): MageCards {
  const cardId = cards.hand[index];
  if (cardId === undefined) return cards;
  return {
    ...cards,
    hand: without(cards.hand, index),
    prepped: [...cards.prepped, { cardId, breaches }],
  };
}

const discardSpells = (cards: MageCards, spells: readonly PreppedSpell[]): MageCards =>
  spells.length === 0
    ? cards
    : {
        ...cards,
        prepped: cards.prepped.filter((spell) => !spells.includes(spell)),
        discarded: [...spells.map(({ cardId }) => cardId).toReversed(), ...cards.discarded],
      };

/** Casts a spell, given its place among the prepped ones: it goes to the discard pile. */
export const castSpell = (cards: MageCards, index: number): MageCards =>
  discardSpells(cards, cards.prepped.slice(index, index + 1));

/** Discards every spell of a breach without casting them, as when it is destroyed. */
export const discardPrepped = (cards: MageCards, breach: number): MageCards =>
  discardSpells(
    cards,
    cards.prepped.filter(({ breaches }) => breaches.includes(breach)),
  );

/** The card is out of the game. Changes nothing when there is no such card to destroy. */
export function destroyMageCard(cards: MageCards, from: DestroyZone, index: number): MageCards {
  if (cards[from][index] === undefined) return cards;
  return { ...cards, [from]: without(cards[from], index) };
}

/** Adds a new card: on top of the discard pile or of the deck, or in hand. */
export const gainMageCard = (cards: MageCards, cardId: string, place: GainPlace): MageCards => ({
  ...cards,
  [place]: place === 'hand' ? [...cards.hand, cardId] : [cardId, ...cards[place]],
});

/** Shuffles the discard pile into the deck. */
export const shuffleDiscardedIn = (cards: MageCards, random: RandomSource): MageCards => ({
  ...cards,
  deck: shuffle([...cards.deck, ...cards.discarded], random),
  discarded: [],
});

export const canDraw = ({ deck, discarded }: MageCards): boolean =>
  deck.length + discarded.length > 0;

/**
 * Gets the next cards of the deck ready to be drawn or looked at. When the deck has too few of them,
 * the discard pile goes under it, turned over without a shuffle.
 */
export const readyNextCards = (cards: MageCards, count: number): MageCards =>
  cards.deck.length >= count || cards.discarded.length === 0
    ? cards
    : { ...cards, deck: [...cards.deck, ...cards.discarded.toReversed()], discarded: [] };

/** Draws a card. An empty deck is first replaced by the discard pile. */
export function drawMageCard(cards: MageCards): MageCards {
  const ready = readyNextCards(cards, 1);
  const [next, ...deck] = ready.deck;
  return next === undefined ? cards : { ...ready, hand: [...ready.hand, next], deck };
}

export const canRefillHand = (cards: MageCards): boolean =>
  cards.hand.length < HAND_SIZE && canDraw(cards);

/** Draws until the hand is full, as at the end of a turn, or until no card is left. */
export const refillHand = (cards: MageCards): MageCards =>
  canRefillHand(cards) ? refillHand(drawMageCard(cards)) : cards;
