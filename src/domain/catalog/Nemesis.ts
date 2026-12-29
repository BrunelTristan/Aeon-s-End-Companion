import type { LocalizedText } from '@domain/shared/Language';

/** The symbols drawn for a token of its own. Any other token has the generic one. */
export const NEMESIS_TOKEN_SYMBOLS = ['fury', 'husk'] as const;
export type NemesisTokenSymbol = (typeof NEMESIS_TOKEN_SYMBOLS)[number];

/** What a nemesis collects during the game, counted on its board. */
export interface NemesisToken {
  /** Its own name, such as "Fury". Missing for the generic "nemesis token". */
  readonly name?: LocalizedText | undefined;
  readonly symbol?: NemesisTokenSymbol | undefined;
  /** How many the nemesis has when the game starts: always, or with 1, 2, 3 and 4 players. */
  readonly start: number | readonly [number, number, number, number];
}

/** A nemesis. Difficulty goes from 1 (easiest) to 10, as printed on the nemesis board. */
export interface Nemesis {
  readonly id: string;
  readonly expansionId: string;
  readonly name: LocalizedText;
  readonly difficulty: number;
  /** Starting life. Missing when the nemesis has no life of its own and is beaten another way. */
  readonly health?: number | undefined;
  /** Missing for the many nemeses that collect no token. */
  readonly token?: NemesisToken | undefined;
}
