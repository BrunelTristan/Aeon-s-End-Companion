import type { LocalizedText } from '@domain/shared/Language';

/** A playable mage. `ability` uses the same markup as card text. */
export interface Mage {
  readonly id: string;
  readonly expansionId: string;
  readonly name: LocalizedText;
  readonly title: LocalizedText;
  readonly abilityName: LocalizedText;
  readonly ability: LocalizedText;
  readonly charges: number;
}
