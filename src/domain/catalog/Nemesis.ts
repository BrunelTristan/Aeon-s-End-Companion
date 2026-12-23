import type { LocalizedText } from '@domain/shared/Language';

/** A nemesis. Difficulty goes from 1 (easiest) to 10, as printed on the nemesis board. */
export interface Nemesis {
  readonly id: string;
  readonly expansionId: string;
  readonly name: LocalizedText;
  readonly difficulty: number;
  readonly health: number;
}
