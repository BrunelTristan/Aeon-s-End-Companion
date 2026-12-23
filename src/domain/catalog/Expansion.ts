import type { LocalizedText } from '@domain/shared/Language';

/**
 * A standalone box can be played on its own. An expansion needs the basic cards of any standalone box,
 * from any wave.
 */
export type ExpansionKind = 'standalone' | 'expansion';

/** One of the game boxes (waves 1–9). The id is stable: collections and saved choices refer to it. */
export interface Expansion {
  readonly id: string;
  readonly wave: number;
  readonly kind: ExpansionKind;
  readonly name: LocalizedText;
}
