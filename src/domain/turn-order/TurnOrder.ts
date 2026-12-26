import type { PlayerCount } from '@domain/setup/SetupChoices';
import type { RandomSource } from '@domain/shared/RandomSource';
import { shuffle } from '@domain/shared/shuffle';

export type TurnOrderCard =
  /** The player at this seat (0 for player 1) takes a turn. */
  | { readonly kind: 'player'; readonly seat: number }
  /** The players choose who takes a turn. */
  | { readonly kind: 'wild' }
  | { readonly kind: 'nemesis' };

/** A card of the draw pile. The players know a seen one until the next shuffle. */
export type DeckCard = TurnOrderCard & { readonly seen?: boolean };

/** The turn order deck during a round. TurnOrderPiles.ts holds what card effects do to it. */
export interface TurnOrder {
  /** The draw pile, next card first. */
  readonly deck: readonly DeckCard[];
  /** The discard pile, in order. The last one is the current turn, unless it was put back. */
  readonly drawn: readonly TurnOrderCard[];
  /** The card of the current turn once an effect put it back in the deck: the turn goes on. */
  readonly putBack?: TurnOrderCard | null;
  /** The seat the players chose for the current turn; only during the turn of a wild card. */
  readonly wildSeat?: number;
}

const player = (seat: number): TurnOrderCard => ({ kind: 'player', seat });

/** The card alone, forgetting whether it was seen in the deck. */
export const plainCard = (card: DeckCard): TurnOrderCard =>
  card.kind === 'player' ? player(card.seat) : { kind: card.kind };

/** The players' cards of the official decks. */
const PLAYER_CARDS: Readonly<Record<PlayerCount, readonly TurnOrderCard[]>> = {
  1: [player(0), player(0), player(0)],
  2: [player(0), player(0), player(1), player(1)],
  3: [player(0), player(1), player(2), { kind: 'wild' }],
  4: [player(0), player(1), player(2), player(3)],
};

const NEMESIS_CARDS: readonly TurnOrderCard[] = [{ kind: 'nemesis' }, { kind: 'nemesis' }];

/** A shuffled deck, before the first turn. */
export const createTurnOrder = (playerCount: PlayerCount, random: RandomSource): TurnOrder => ({
  deck: shuffle([...PLAYER_CARDS[playerCount], ...NEMESIS_CARDS], random),
  drawn: [],
});

/** Draws the next turn. An empty deck means the round is over: all cards are shuffled again first. */
export function drawTurn({ deck, drawn }: TurnOrder, random: RandomSource): TurnOrder {
  const newRound = deck.length === 0;
  const [next, ...rest] = newRound ? shuffle(drawn, random) : deck;
  if (!next) throw new RangeError('The turn order deck has no cards');
  const card = plainCard(next);
  return { deck: rest, drawn: newRound ? [card] : [...drawn, card] };
}

/** Whose turn it is, or null before the first turn. */
export const currentTurn = ({ drawn, putBack }: TurnOrder): TurnOrderCard | null =>
  putBack ?? drawn.at(-1) ?? null;

/** The place of the current turn's card in the discard pile, or -1 when it is not there. */
export const currentTurnIndex = ({ drawn, putBack }: TurnOrder): number =>
  putBack ? -1 : drawn.length - 1;

/** The seat of the player who takes the current turn; null when nobody does, or not chosen yet. */
export function playingSeat(turnOrder: TurnOrder): number | null {
  const turn = currentTurn(turnOrder);
  if (turn?.kind === 'wild') return turnOrder.wildSeat ?? null;
  return turn?.kind === 'player' ? turn.seat : null;
}

/** A wild card was drawn, and the players have yet to choose who takes the turn. */
export const awaitsPlayer = (turnOrder: TurnOrder): boolean =>
  currentTurn(turnOrder)?.kind === 'wild' && playingSeat(turnOrder) === null;

/** Gives the turn of a wild card to a player. Changes nothing when there is no choice to make. */
export const choosePlayer = (turnOrder: TurnOrder, seat: number): TurnOrder =>
  awaitsPlayer(turnOrder) ? { ...turnOrder, wildSeat: seat } : turnOrder;
