import type { LocalizedText } from '@domain/shared/Language';

/**
 * Where the coloured quarter of a closed breach is, in the order the breach turns: each focus moves
 * it to the next one, and one more focus than `up` opens the breach.
 */
export const BREACH_POSITIONS = ['right', 'down', 'left', 'up'] as const;
export type BreachPosition = (typeof BREACH_POSITIONS)[number];

/** A closed breach that does not have the usual costs of its number, such as those of Lucien. */
export interface SpecialBreach {
  readonly position: BreachPosition;
  /** In aether, for each position from the starting one to `up`. Focusing always costs the last one. */
  readonly openCosts: readonly number[];
}

/** How a breach is placed on the mage's board: `none` when the mage does not have this breach. */
export type StartingBreach = 'none' | 'open' | BreachPosition | SpecialBreach;

/** A playable mage. `ability` uses the same markup as card text. */
export interface Mage {
  readonly id: string;
  readonly expansionId: string;
  readonly name: LocalizedText;
  readonly title: LocalizedText;
  readonly abilityName: LocalizedText;
  readonly ability: LocalizedText;
  readonly charges: number;
  /** Breaches I to IV when the game starts. */
  readonly breaches: readonly [StartingBreach, StartingBreach, StartingBreach, StartingBreach];
  /**
   * The damage that breaches I to IV add to a spell once opened, when it is not the usual one: 1 for
   * III and IV. What a special breach does besides damage is not known here.
   */
  readonly castDamages?: readonly [number, number, number, number] | undefined;
  /** Ids of the five cards in hand when the game starts: starter cards and unique cards. */
  readonly startingHand: readonly string[];
  /** Ids of the five cards in the deck when the game starts. */
  readonly startingDeck: readonly string[];
}
