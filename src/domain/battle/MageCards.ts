import type { Mage } from '@domain/catalog/Mage';

/** The players draw until they have this many cards at the end of their turn. */
export const HAND_SIZE = 5;

/**
 * The cards of a mage, by id. The same id is there several times when the mage has several copies.
 * They are never shuffled: the players know and choose their order.
 */
export interface MageCards {
  readonly hand: readonly string[];
  /** The next card first. */
  readonly deck: readonly string[];
  /** The most recent card first. */
  readonly discarded: readonly string[];
  /** Spells prepped to a breach, the oldest first. */
  readonly prepped: readonly string[];
}

/**
 * What the players do with one card: `discard` and `prep` a card in hand, `cast` a prepped spell,
 * which discards it, and `takeBack` a discarded card in hand.
 */
export type MageCardMove = 'discard' | 'prep' | 'cast' | 'takeBack';

type Zone = keyof MageCards;

const MOVES: Readonly<Record<MageCardMove, { readonly from: Zone; readonly to: Zone }>> = {
  discard: { from: 'hand', to: 'discarded' },
  prep: { from: 'hand', to: 'prepped' },
  cast: { from: 'prepped', to: 'discarded' },
  takeBack: { from: 'discarded', to: 'hand' },
};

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

/** Changes nothing when there is no card at this place. */
export function moveMageCard(cards: MageCards, move: MageCardMove, index: number): MageCards {
  const cardId = movedCard(cards, move, index);
  if (cardId === undefined) return cards;
  const { from, to } = MOVES[move];
  return {
    ...cards,
    [from]: cards[from].filter((_, at) => at !== index),
    [to]: to === 'discarded' ? [cardId, ...cards[to]] : [...cards[to], cardId],
  };
}

export const canDraw = ({ deck, discarded }: MageCards): boolean =>
  deck.length + discarded.length > 0;

/** Draws a card. An empty deck is first replaced by the discard pile, turned over without a shuffle. */
export function drawMageCard(cards: MageCards): MageCards {
  const turnedOver = cards.deck.length === 0;
  const deck = turnedOver ? cards.discarded.toReversed() : cards.deck;
  const [next, ...rest] = deck;
  if (next === undefined) return cards;
  return {
    ...cards,
    hand: [...cards.hand, next],
    deck: rest,
    discarded: turnedOver ? [] : cards.discarded,
  };
}

export const canRefillHand = (cards: MageCards): boolean =>
  cards.hand.length < HAND_SIZE && canDraw(cards);

/** Draws until the hand is full, as at the end of a turn, or until no card is left. */
export const refillHand = (cards: MageCards): MageCards =>
  canRefillHand(cards) ? refillHand(drawMageCard(cards)) : cards;
