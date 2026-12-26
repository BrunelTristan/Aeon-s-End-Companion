import type { RandomSource } from '@domain/shared/RandomSource';
import { shuffle } from '@domain/shared/shuffle';
import {
  currentTurn,
  currentTurnIndex,
  plainCard,
  type DeckCard,
  type TurnOrder,
  type TurnOrderCard,
} from './TurnOrder';

/*
 * What card effects do to the turn order deck. The players apply them by hand. Places are indexes:
 * 0 is the next card of the draw pile, and the first card drawn of the discard pile.
 */

/** Where a discarded card goes back in the draw pile. */
export type DeckPlace = 'top' | 'bottom' | 'shuffled';

const without = <T>(cards: readonly T[], index: number): T[] =>
  cards.filter((_, at) => at !== index);

const isSame = (a: TurnOrderCard, b: TurnOrderCard): boolean =>
  a.kind === 'player' ? b.kind === 'player' && a.seat === b.seat : a.kind === b.kind;

/** Reveals one card of the draw pile, or all of them. They stay known until the next shuffle. */
export const showCards = (turnOrder: TurnOrder, which: number | 'all'): TurnOrder => ({
  ...turnOrder,
  deck: turnOrder.deck.map((card, index) =>
    which === 'all' || index === which ? { ...card, seen: true } : card,
  ),
});

/** Moves a card to another place of the draw pile. Changes nothing when a place does not exist. */
export function moveCard(turnOrder: TurnOrder, from: number, to: number): TurnOrder {
  const card = turnOrder.deck[from];
  if (!card || !(to in turnOrder.deck)) return turnOrder;
  const others = without(turnOrder.deck, from);
  return { ...turnOrder, deck: [...others.slice(0, to), card, ...others.slice(to)] };
}

/** A card can only be discarded once somebody plays: it would else pass for the current turn. */
export const canDiscard = (turnOrder: TurnOrder): boolean => currentTurn(turnOrder) !== null;

/** Discards a card of the draw pile, which gives no turn. The current turn's card stays last. */
export function discardCard(turnOrder: TurnOrder, index: number): TurnOrder {
  const { deck, drawn, putBack } = turnOrder;
  const found = deck[index];
  if (!found || !canDiscard(turnOrder)) return turnOrder;
  const card = plainCard(found);
  const rest = { ...turnOrder, deck: without(deck, index) };
  if (!putBack) return { ...rest, drawn: [...drawn.slice(0, -1), card, ...drawn.slice(-1)] };
  // The current turn's card may come back, for example to correct a mistake.
  return { ...rest, drawn: [...drawn, card], putBack: isSame(card, putBack) ? null : putBack };
}

/**
 * Puts a discarded card back in the draw pile. On top or at the bottom, everybody knows where it
 * is; shuffled in, no card of the pile is known any more. The current turn goes on without its card.
 */
export function returnCard(
  turnOrder: TurnOrder,
  index: number,
  place: DeckPlace,
  random: RandomSource,
): TurnOrder {
  const { deck, drawn } = turnOrder;
  const card = drawn[index];
  if (!card) return turnOrder;
  const known: DeckCard = { ...card, seen: true };
  const decks: Readonly<Record<DeckPlace, () => readonly DeckCard[]>> = {
    top: () => [known, ...deck],
    bottom: () => [...deck, known],
    shuffled: () => shuffle([...deck, card].map(plainCard), random),
  };
  return {
    ...turnOrder,
    deck: decks[place](),
    drawn: without(drawn, index),
    ...(index === currentTurnIndex(turnOrder) && { putBack: card }),
  };
}
