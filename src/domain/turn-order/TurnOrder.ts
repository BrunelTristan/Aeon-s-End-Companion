import type { PlayerCount } from '@domain/setup/SetupChoices';
import type { RandomSource } from '@domain/shared/RandomSource';
import { shuffle } from '@domain/shared/shuffle';

export type TurnOrderCard =
  /** The player at this seat (0 for player 1) takes a turn. */
  | { readonly kind: 'player'; readonly seat: number }
  /** The players choose who takes a turn. */
  | { readonly kind: 'wild' }
  | { readonly kind: 'nemesis' };

/** The turn order deck during a round. */
export interface TurnOrder {
  /** Face down, next card first. */
  readonly deck: readonly TurnOrderCard[];
  /** Drawn this round, in order. The last one is the current turn. */
  readonly drawn: readonly TurnOrderCard[];
  /** The seat the players chose for the current turn; only during the turn of a wild card. */
  readonly wildSeat?: number;
}

const player = (seat: number): TurnOrderCard => ({ kind: 'player', seat });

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
  return { deck: rest, drawn: newRound ? [next] : [...drawn, next] };
}

/** Whose turn it is, or null before the first turn. */
export const currentTurn = ({ drawn }: TurnOrder): TurnOrderCard | null => drawn.at(-1) ?? null;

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
