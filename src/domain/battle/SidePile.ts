import type { SidePileRule } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { RandomSource } from '@domain/shared/RandomSource';
import { shuffle } from '@domain/shared/shuffle';

/** The side cards of a nemesis that the players gain. Shuffled once, when the game starts. */
export interface SidePile {
  readonly rule: SidePileRule;
  /** The cards left, by id, the next one first. */
  readonly cards: readonly string[];
  /** Every card that comes from the pile, wherever it is now. */
  readonly allCards: readonly string[];
}

/** The side pile of a nemesis; null when the players gain no side card, or when there is none. */
export function createSidePile(
  rule: SidePileRule | undefined,
  sideCards: readonly NemesisCard[],
  random: RandomSource,
): SidePile | null {
  if (!rule) return null;
  const allCards = sideCards.filter(({ type }) => type === rule.type).map(({ id }) => id);
  return allCards.length > 0 ? { rule, cards: shuffle(allCards, random), allCards } : null;
}

/** Puts a destroyed card back under the pile. Changes nothing for a card that does not come from it. */
export const returnToSidePile = (pile: SidePile, cardId: string): SidePile =>
  pile.allCards.includes(cardId) ? { ...pile, cards: [...pile.cards, cardId] } : pile;
