import type { DifficultyMode } from '@domain/catalog/DifficultyMode';
import type { SideDeckRule } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { RandomSource } from '@domain/shared/RandomSource';
import { pickOne } from '@domain/shared/pickOne';
import { activeCard, printedCard, type NemesisPlay } from './NemesisPlay';

/** The rule of a side deck in one game, whose difficulty mode is known. */
export interface PlayedSideDeckRule extends Omit<SideDeckRule, 'tokensLost'> {
  readonly tokensLost: number;
}

/** What makes the nemesis draw side cards, and how many. */
export interface SideDrawCause {
  /** The nemesis card that says so, by id; null for the side card at the end of the nemesis turn. */
  readonly by: string | null;
  readonly total: number;
}

/** A side card drawn and not resolved yet. */
export interface CurrentSideCard extends SideDrawCause {
  readonly cardId: string;
  /** 1 for the first side card of its cause. */
  readonly position: number;
  /** Tokens the nemesis lost for it; null until the players remove them. */
  readonly tokensLost: number | null;
}

/** The side deck. Its order does not matter: each card is shuffled back once it is resolved. */
export interface SideDeck {
  readonly rule: PlayedSideDeckRule;
  /** Every card of the deck, by id. */
  readonly cards: readonly string[];
  readonly current: CurrentSideCard | null;
  /** The side card at the end of this nemesis turn was drawn: there is only one. */
  readonly lastDrawn: boolean;
}

/** The side deck of a nemesis; null when it draws no side card, or when there is none. */
export function createSideDeck(
  rule: SideDeckRule | undefined,
  sideCards: readonly NemesisCard[],
  mode: DifficultyMode,
): SideDeck | null {
  if (!rule) return null;
  const cards = sideCards.filter(({ type }) => type === rule.type).map(({ id }) => id);
  const played = { ...rule, tokensLost: rule.tokensLost[mode] };
  return cards.length > 0 ? { rule: played, cards, current: null, lastDrawn: false } : null;
}

/** Draws a side card at random. */
export function drawSideCard(
  sideDeck: SideDeck,
  cause: SideDrawCause,
  position: number,
  random: RandomSource,
): SideDeck {
  const cardId = pickOne(sideDeck.cards, random);
  if (cardId === undefined) return sideDeck;
  return {
    ...sideDeck,
    current: { ...cause, cardId, position, tokensLost: null },
    lastDrawn: sideDeck.lastDrawn || cause.by === null,
  };
}

/** The side cards that the card to resolve now draws, if any. A power does it once its last token is removed. */
export function sideDrawCause(play: NemesisPlay): SideDrawCause | null {
  const card = play.inPlay[activeCard(play) ?? -1];
  const total = card && printedCard(play, card.cardId)?.sideDraws;
  return card && total && (card.type !== 'power' || card.tokens === 0)
    ? { by: card.cardId, total }
    : null;
}
