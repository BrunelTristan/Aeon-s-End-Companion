import type { DifficultyMode } from '@domain/catalog/DifficultyMode';
import type { SideDestroyPlace, SidePileRule } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { RandomSource } from '@domain/shared/RandomSource';
import { shuffle } from '@domain/shared/shuffle';

/** The rule of a side pile during a game, whose difficulty mode is known. */
export type PlayedSidePileRule = Omit<SidePileRule, 'destroyedTo'>;

/** The side cards of a nemesis that the players gain. Shuffled once, when the game starts. */
export interface SidePile {
  readonly rule: PlayedSidePileRule;
  /** The cards left, by id, the next one first. */
  readonly cards: readonly string[];
  /** Every card that comes from the pile, wherever it is now. */
  readonly allCards: readonly string[];
  /**
   * Where its cards go once destroyed. Missing from the games kept before the app had this rule: to
   * the bottom of the pile.
   */
  readonly destroyedTo?: SideDestroyPlace | undefined;
}

/** The side pile of a nemesis; null when the players gain no side card, or when there is none. */
export function createSidePile(
  rule: SidePileRule | undefined,
  sideCards: readonly NemesisCard[],
  mode: DifficultyMode,
  random: RandomSource,
): SidePile | null {
  if (!rule) return null;
  const { destroyedTo, ...played } = rule;
  const allCards = sideCards.filter(({ type }) => type === rule.type).map(({ id }) => id);
  return allCards.length > 0
    ? {
        rule: played,
        cards: shuffle(allCards, random),
        allCards,
        destroyedTo: destroyedTo[mode],
      }
    : null;
}

/** Whether this card goes to the discard pile of a mage once destroyed: the players choose which one. */
export const staysWithMages = (pile: SidePile | null, cardId: string): boolean =>
  pile?.destroyedTo === 'discarded' && pile.allCards.includes(cardId);

/** Puts a destroyed card back under the pile. Changes nothing for a card that does not come from it. */
export const returnToSidePile = (pile: SidePile, cardId: string): SidePile =>
  pile.allCards.includes(cardId) ? { ...pile, cards: [...pile.cards, cardId] } : pile;
