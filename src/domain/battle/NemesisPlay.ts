import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { DECK_TIERS, type CardsPerTier, type DeckTier } from './NemesisDeck';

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

/** A card still face down: its back shows its tier. */
export interface DeckCard extends CardInPlay {
  readonly tier: DeckTier;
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

/** Where the players are in the nemesis turn. */
export interface NemesisTurn {
  /** Index in `inPlay` of the card to resolve. */
  readonly current: number;
  /** How many cards were resolved this turn, those that left play included. */
  readonly resolved: number;
  /** The new card of the turn is in play. */
  readonly revealed: boolean;
}

/** The nemesis deck once the game starts. */
export interface NemesisPlay {
  /** Face down, next card first. */
  readonly deck: readonly DeckCard[];
  /** How many cards of each tier the deck had when the game started. */
  readonly tierSizes: CardsPerTier;
  /** Oldest first, which is the order to resolve them. An attack stays until the turn ends. */
  readonly inPlay: readonly CardInPlay[];
  /** Null when it is not the nemesis's turn. */
  readonly turn: NemesisTurn | null;
}

/** What is left to do before the nemesis turn can end. */
export interface NemesisStep {
  /** 1 for the first card of the turn. */
  readonly position: number;
  /** The cards of this turn, the new one included. */
  readonly total: number;
  /** What comes once the current card is resolved: another card in play, or the new one. */
  readonly next: 'card' | 'reveal';
}

const toDeck = ({ id, type, tier, health, shield, power }: NemesisCard): DeckCard => {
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
  };
};

const cardsOfTier = (deck: readonly Pick<NemesisCard, 'tier'>[], tier: DeckTier): number =>
  deck.filter((card) => card.tier === tier).length;

export const createNemesisPlay = (deck: readonly NemesisCard[]): NemesisPlay => ({
  deck: deck.map(toDeck),
  tierSizes: { 1: cardsOfTier(deck, 1), 2: cardsOfTier(deck, 2), 3: cardsOfTier(deck, 3) },
  inPlay: [],
  turn: null,
});

/** How much of a tier is still in the nemesis deck. */
export interface TierState {
  readonly tier: DeckTier;
  readonly total: number;
  readonly left: number;
}

/** The nemesis deck by tier, in the order it is drawn. */
export const deckTiers = ({ deck, tierSizes }: NemesisPlay): TierState[] =>
  DECK_TIERS.map((tier) => ({ tier, total: tierSizes[tier], left: cardsOfTier(deck, tier) }));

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
 * The tier the game has reached: the one of the last drawn card. It only changes in the nemesis turn
 * that draws the first card of the next tier, from the start of that turn. Null without any card.
 */
export function currentTier(play: NemesisPlay): DeckTier | null {
  const next = play.deck[0]?.tier;
  if (next && awaitsNewCard(play)) return next;
  const started = deckTiers(play).filter(({ left, total }) => left < total);
  return started.at(-1)?.tier ?? next ?? null;
}

/** The next step of the nemesis turn, or null when the next turn can be drawn. */
export function nemesisStep(play: NemesisPlay): NemesisStep | null {
  const { turn, inPlay } = play;
  if (!turn || turn.revealed) return null;

  const later = inPlay.slice(turn.current + 1).filter((card) => !isSpent(card)).length;
  const position = turn.resolved + 1;
  return { position, total: position + later + 1, next: later > 0 ? 'card' : 'reveal' };
}

/** Whether the catalogue still has every card of the game. */
export const knowsEveryCard = (
  { deck, inPlay }: NemesisPlay,
  cards: readonly Pick<NemesisCard, 'id'>[],
): boolean => {
  const ids = new Set([EMPTY_DECK_ATTACK.cardId, ...cards.map(({ id }) => id)]);
  return [...deck, ...inPlay].every(({ cardId }) => ids.has(cardId));
};

const without = (cards: readonly CardInPlay[], index: number): CardInPlay[] =>
  cards.filter((_, i) => i !== index);

/** Makes a card the one to resolve. A power loses a token first. */
function resolveCard(play: NemesisPlay, current: number, resolved: number): NemesisPlay {
  if (current < play.inPlay.length) {
    return {
      ...play,
      inPlay: play.inPlay.map((card, index) =>
        index === current && card.tokens !== null
          ? { ...card, tokens: Math.max(0, card.tokens - 1) }
          : card,
      ),
      turn: { current, resolved, revealed: false },
    };
  }
  const [drawn = EMPTY_DECK_ATTACK, ...deck] = play.deck;
  return {
    ...play,
    deck,
    inPlay: [...play.inPlay, drawn],
    turn: { current, resolved, revealed: true },
  };
}

/** Starts the nemesis turn with the oldest card in play, or the new card when there is none. */
export const startNemesisTurn = (play: NemesisPlay): NemesisPlay =>
  resolveCard(endNemesisTurn(play), 0, 0);

/** The current card is resolved: goes to the next one in play, then reveals the new card. */
export function resolveNextCard(play: NemesisPlay): NemesisPlay {
  if (!play.turn || !nemesisStep(play)) return play;
  const { current, resolved } = play.turn;
  const stays = (card: CardInPlay) => !isSpent(card);
  return resolveCard(
    { ...play, inPlay: play.inPlay.filter(stays) },
    play.inPlay.slice(0, current + 1).filter(stays).length,
    resolved + 1,
  );
}

/** Clears the table for the next turn: attacks and spent cards are discarded. */
export const endNemesisTurn = (play: NemesisPlay): NemesisPlay => ({
  ...play,
  inPlay: play.inPlay.filter((card) => card.type !== 'attack' && !isSpent(card)),
  turn: null,
});

/** Discards a card, as when the players pay to get rid of a power. Not during the nemesis turn. */
export const discardFromPlay = (play: NemesisPlay, index: number): NemesisPlay =>
  play.turn ? play : { ...play, inPlay: without(play.inPlay, index) };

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
