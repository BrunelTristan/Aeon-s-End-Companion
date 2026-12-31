import type { DeckBottomRule, NemesisCard } from '@domain/catalog/NemesisCard';
import { DECK_TIERS, type DeckTier } from './NemesisDeck';

/** What the players count on a nemesis card in play. */
export type CardCounter = 'life' | 'shield' | 'tokens';

/** A card of the nemesis deck, by id: its name and text stay in the catalogue. */
export interface CardInPlay {
  readonly cardId: string;
  readonly type: 'attack' | 'minion' | 'power';
  /** Life of a minion; null while its text has not set it yet, and for other cards. */
  readonly life: number | null;
  /** Shield tokens of a minion. */
  readonly shield: number;
  /** Power tokens left on a power; null for other cards. */
  readonly tokens: number | null;
}

/** A card as printed, before anything is counted on it. Its back shows its tier. */
export interface DeckCard extends CardInPlay {
  readonly tier: DeckTier;
  /** When it goes to the bottom of the deck; other cards go to the discard pile. */
  readonly toDeckBottom?: DeckBottomRule;
  /** How many side cards it makes the nemesis draw. */
  readonly sideDraws?: number;
  /** The life of each token of the nemesis while it is in play. */
  readonly tokenLife?: number;
}

/** A card of the nemesis deck. The players know the cards they have seen, as the deck is never shuffled. */
export interface HiddenCard extends DeckCard {
  readonly seen?: boolean;
}

/**
 * Stands for the card that an empty nemesis deck cannot give: the nemesis unleashes three times
 * instead of drawing. It plays like an attack, but it is not a card of the catalogue.
 */
export const EMPTY_DECK_ATTACK: CardInPlay = {
  cardId: 'empty-deck',
  type: 'attack',
  life: null,
  shield: 0,
  tokens: null,
};

/** A card that came back from the discard pile during the nemesis turn. */
export interface BroughtBackCard {
  readonly cardId: string;
  /** The card that was being resolved, which brought it back. */
  readonly by: string | undefined;
}

/** Where the players are in the nemesis turn. */
export interface NemesisTurn {
  /** Index in `inPlay` of the card to resolve; past the last one when that card was discarded. */
  readonly current: number;
  /** How many cards were resolved this turn, those that left play included. */
  readonly resolved: number;
  /** The new card of the turn is in play. */
  readonly revealed: boolean;
  /** An attack among them is resolved this turn; a minion or a power waits for the next one. */
  readonly broughtBack: readonly BroughtBackCard[];
}

/** The nemesis deck once the game starts. */
export interface NemesisPlay {
  /** Face down, next card first. */
  readonly deck: readonly HiddenCard[];
  /** The tier of the last card that left the deck; null before the first one. */
  readonly reached: DeckTier | null;
  /** Every card the deck had when the game started, in the order it had then. */
  readonly cards: readonly DeckCard[];
  /** Oldest first, which is the order to resolve them. An attack stays until the turn ends. */
  readonly inPlay: readonly CardInPlay[];
  /** The nemesis discard pile: the last one is the most recently discarded. */
  readonly discarded: readonly DeckCard[];
  /** Null when it is not the nemesis's turn. */
  readonly turn: NemesisTurn | null;
}

/** What is left to do before the nemesis turn can end. Attacks brought back come even after the new card. */
export interface NemesisStep {
  /** 1 for the first card of the turn. */
  readonly position: number;
  /** The cards of this turn, the new one included. */
  readonly total: number;
  /** What comes once the current card is resolved: another card in play, or the new one. */
  readonly next: 'card' | 'reveal';
}

const toDeck = ({
  id,
  type,
  tier,
  health,
  shield,
  power,
  toDeckBottom,
  sideDraws,
  tokenLife,
}: NemesisCard): DeckCard => {
  if (tier === 0 || (type !== 'attack' && type !== 'minion' && type !== 'power')) {
    throw new RangeError(`"${id}" does not go in a nemesis deck`);
  }
  return {
    cardId: id,
    type,
    tier,
    life: type === 'minion' ? (health ?? null) : null,
    shield: shield ?? 0,
    tokens: type === 'power' ? (power ?? 0) : null,
    ...(toDeckBottom && { toDeckBottom }),
    ...(sideDraws && { sideDraws }),
    ...(tokenLife && { tokenLife }),
  };
};

/** The card alone, forgetting whether it was seen in the deck. */
const plainCard = ({ seen: _, ...card }: HiddenCard): DeckCard => card;

/** The card of the game as printed. The empty deck's attack is no card. */
export const printedCard = ({ cards }: NemesisPlay, cardId: string): DeckCard | undefined =>
  cards.find((card) => card.cardId === cardId);

/** The life that a card in play gives to each token of the nemesis; null when none does. */
export const tokenLife = (play: NemesisPlay): number | null =>
  play.inPlay
    .map(({ cardId }) => printedCard(play, cardId)?.tokenLife)
    .find((life) => life !== undefined) ?? null;

/** Takes the next card out of the deck. */
const drawTop = ({ deck: [top, ...deck], ...play }: NemesisPlay): NemesisPlay => ({
  ...play,
  deck,
  reached: top?.tier ?? play.reached,
});

/** Puts a card back in the deck, where the players know it is. */
export function returnToDeck(
  play: NemesisPlay,
  card: DeckCard,
  place: 'top' | 'bottom',
): NemesisPlay {
  const known: HiddenCard = { ...card, seen: true };
  return {
    ...play,
    deck: place === 'top' ? [known, ...play.deck] : [...play.deck, known],
  };
}

export function createNemesisPlay(deck: readonly NemesisCard[]): NemesisPlay {
  const cards = deck.map(toDeck);
  return { deck: cards, reached: null, cards, inPlay: [], discarded: [], turn: null };
}

/** A minion without life, or a power that has just resolved: it leaves play at the next step. */
export const isSpent = ({ life, tokens }: CardInPlay): boolean => life === 0 || tokens === 0;

/** The card to resolve now, as an index in `inPlay`; null when there is none. */
export const currentCard = ({ turn, inPlay }: NemesisPlay): number | null =>
  turn && turn.current < inPlay.length ? turn.current : null;

/** The current card if it has an effect now: a minion does nothing in the turn that reveals it. */
export const activeCard = (play: NemesisPlay): number | null => {
  const index = currentCard(play);
  const justArrived = play.turn?.revealed && play.inPlay[index ?? -1]?.type === 'minion';
  return justArrived ? null : index;
};

/** Whether the new card of the turn still has to be revealed. */
export const awaitsNewCard = ({ turn }: NemesisPlay): boolean => turn !== null && !turn.revealed;

/**
 * The tier the game has reached: the one of the last card that left the deck. It changes in the
 * nemesis turn that draws the first card of another tier, from the start of that turn, or when an
 * effect discards that card. Null without any card.
 */
export function currentTier(play: NemesisPlay): DeckTier | null {
  const next = play.deck[0]?.tier ?? null;
  return (awaitsNewCard(play) ? (next ?? play.reached) : play.reached) ?? next;
}

/** The cards of a tier. */
export interface TierState {
  readonly tier: DeckTier;
  /** For each card, in the order the game started with, whether it is in the deck now. */
  readonly inDeck: readonly boolean[];
}

/** The nemesis deck by tier. A card keeps its place for the whole game, wherever effects put it. */
export function deckTiers({ deck, cards }: NemesisPlay): TierState[] {
  const left = new Set(deck.map(({ cardId }) => cardId));
  return DECK_TIERS.map((tier) => ({
    tier,
    inDeck: cards.filter((card) => card.tier === tier).map(({ cardId }) => left.has(cardId)),
  }));
}

/** Whether a card came back into play during this nemesis turn. */
export const isBroughtBack = ({ turn, inPlay }: NemesisPlay, index: number): boolean =>
  turn?.broughtBack.some(({ cardId }) => cardId === inPlay[index]?.cardId) ?? false;

/** Whether the card being resolved has already brought a card back. */
export function hasBroughtBack({ turn, inPlay }: NemesisPlay): boolean {
  const current = turn && inPlay[turn.current]?.cardId;
  return turn?.broughtBack.some(({ by }) => by === current) ?? false;
}

/** The cards from this place on that are still to resolve this turn, as indexes in `inPlay`. */
const cardsToResolve = (play: NemesisPlay, from: number): number[] =>
  play.inPlay.flatMap((card, index) => {
    const waits = isBroughtBack(play, index) && card.type !== 'attack';
    return index < from || isSpent(card) || waits ? [] : [index];
  });

/** The next step of the nemesis turn, or null when the next turn can be drawn. */
export function nemesisStep(play: NemesisPlay): NemesisStep | null {
  const { turn } = play;
  if (!turn) return null;
  const later = cardsToResolve(play, turn.current + 1).length;
  if (turn.revealed && later === 0) return null;

  const position = turn.resolved + 1;
  const total = position + later + (turn.revealed ? 0 : 1);
  return { position, total, next: later > 0 ? 'card' : 'reveal' };
}

/** Whether the catalogue still has every card of the game. */
export const knowsEveryCard = (
  { cards }: NemesisPlay,
  known: readonly Pick<NemesisCard, 'id'>[],
): boolean => {
  const ids = new Set(known.map(({ id }) => id));
  return cards.every(({ cardId }) => ids.has(cardId));
};

/** Puts a card that has just left play or the deck where it goes: the discard pile, or the deck. */
function putAway(play: NemesisPlay, card: DeckCard, why: DeckBottomRule): NemesisPlay {
  const toBottom = card.toDeckBottom === 'discarded' || card.toDeckBottom === why;
  return toBottom
    ? returnToDeck(play, card, 'bottom')
    : { ...play, discarded: [...play.discarded, card] };
}

/** Takes cards out of play, oldest first. They become as printed again. */
function leavePlay(
  play: NemesisPlay,
  why: DeckBottomRule,
  leaves: (card: CardInPlay, index: number) => boolean,
): NemesisPlay {
  const leaving = play.inPlay.filter(leaves);
  if (leaving.length === 0) return play;
  return leaving
    .flatMap(({ cardId }) => printedCard(play, cardId) ?? [])
    .reduce<NemesisPlay>((next, card) => putAway(next, card, why), {
      ...play,
      inPlay: play.inPlay.filter((card, index) => !leaves(card, index)),
    });
}

/**
 * Makes the next card from this place the one to resolve. A power loses a token first. Once the new
 * card of the turn is revealed, there may be none left.
 */
function resolveCard(play: NemesisPlay, from: number, resolved: number): NemesisPlay {
  const [current] = cardsToResolve(play, from);
  const broughtBack = play.turn?.broughtBack ?? [];
  if (current !== undefined) {
    return {
      ...play,
      inPlay: play.inPlay.map((card, index) =>
        index === current && card.tokens !== null
          ? { ...card, tokens: Math.max(0, card.tokens - 1) }
          : card,
      ),
      turn: { current, resolved, revealed: play.turn?.revealed ?? false, broughtBack },
    };
  }
  if (play.turn?.revealed) {
    return { ...play, turn: { ...play.turn, current: play.inPlay.length, resolved } };
  }
  const [top] = play.deck;
  return {
    ...drawTop(play),
    inPlay: [...play.inPlay, top ? plainCard(top) : EMPTY_DECK_ATTACK],
    turn: { current: play.inPlay.length, resolved, revealed: true, broughtBack },
  };
}

/** Starts the nemesis turn with the oldest card in play, or the new card when there is none. */
export const startNemesisTurn = (play: NemesisPlay): NemesisPlay =>
  resolveCard(endNemesisTurn(play), 0, 0);

/**
 * The current card is resolved: goes to the next one in play, then reveals the new card. An attack
 * that the new card brought back comes last.
 */
export function resolveNextCard(play: NemesisPlay): NemesisPlay {
  if (!play.turn || !nemesisStep(play)) return play;
  const { current, resolved } = play.turn;
  return resolveCard(
    leavePlay(play, 'resolved', isSpent),
    play.inPlay.slice(0, current + 1).filter((card) => !isSpent(card)).length,
    resolved + 1,
  );
}

/** Clears the table for the next turn: attacks and spent cards leave play. */
export const endNemesisTurn = (play: NemesisPlay): NemesisPlay => ({
  ...leavePlay(play, 'resolved', (card) => card.type === 'attack' || isSpent(card)),
  turn: null,
});

/**
 * Whether an effect can discard a card in play without resolving it: any power, whatever it says, or
 * an attack that is not resolved yet. A minion leaves play when it loses its life.
 */
export function canDiscard({ inPlay, turn }: NemesisPlay, index: number): boolean {
  const card = inPlay[index];
  if (card?.type !== 'attack') return card?.type === 'power';
  return turn !== null && index >= turn.current && card.cardId !== EMPTY_DECK_ATTACK.cardId;
}

/**
 * Discards a card, as when the players pay to get rid of a power, or cancel the new card of the
 * nemesis turn. When it was the card to resolve, the turn goes on to the next one.
 */
export function discardFromPlay(play: NemesisPlay, index: number): NemesisPlay {
  const { turn } = play;
  const next = leavePlay(play, 'discarded', (_, i) => i === index);
  if (!turn || next === play || index > turn.current) return next;
  return index === turn.current
    ? resolveCard(next, index, turn.resolved)
    : { ...next, turn: { ...turn, current: turn.current - 1 } };
}

/** Discards the next card of the deck without playing it. Changes nothing once the deck is empty. */
export function discardTopCard(play: NemesisPlay): NemesisPlay {
  const [top] = play.deck;
  return top ? putAway(drawTop(play), plainCard(top), 'discarded') : play;
}

/** The place in `discarded` of the most recent card of a type, or null when there is none. */
export function lastDiscarded({ discarded }: NemesisPlay, type: CardInPlay['type']): number | null {
  const index = discarded.findLastIndex((card) => card.type === type);
  return index < 0 ? null : index;
}

/**
 * Puts a discarded card back into play as printed: a minion gets its starting life again. It comes
 * after the other cards. During the nemesis turn, an attack is resolved again before the turn can
 * end; a minion or a power has just arrived, so it does nothing until the next nemesis turn.
 *
 * @param index its place in `discarded`
 */
export function returnToPlay(play: NemesisPlay, index: number): NemesisPlay {
  const { turn, inPlay, discarded } = play;
  const card = discarded[index];
  if (!card) return play;
  const { cardId } = card;
  // With no card left to resolve, an attack is the next one; a minion or a power waits.
  const skipped = turn?.current === inPlay.length && card.type !== 'attack';
  return {
    ...play,
    inPlay: [...inPlay, card],
    discarded: discarded.filter((_, i) => i !== index),
    turn: turn && {
      ...turn,
      current: turn.current + (skipped ? 1 : 0),
      broughtBack: [
        ...turn.broughtBack.filter((other) => other.cardId !== cardId),
        { cardId, by: inPlay[turn.current]?.cardId },
      ],
    },
  };
}

/** Adds to or removes from what is counted on a card. Never below 0. */
export const changeCounter = (
  play: NemesisPlay,
  index: number,
  counter: CardCounter,
  change: number,
): NemesisPlay => ({
  ...play,
  inPlay: play.inPlay.map((card, i) => {
    if (i !== index) return card;
    const next = (card[counter] ?? 0) + change;
    // A minion waiting for its life has none to lose.
    return card[counter] === null && next <= 0 ? card : { ...card, [counter]: Math.max(0, next) };
  }),
});
