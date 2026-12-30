import type { LocalizedText } from '@domain/shared/Language';

export const CARD_TYPES = ['gem', 'relic', 'spell'] as const;
export type CardType = (typeof CARD_TYPES)[number];

/**
 * A market (supply) card. `text` uses a small markup: lines are separated by `\n`, `**bold**`,
 * `_hint_`, `Æ` for aether, and a line that is exactly `{or}` or `{hr}` is a divider.
 */
export interface SupplyCard {
  readonly id: string;
  readonly expansionId: string;
  readonly type: CardType;
  readonly cost: number;
  readonly name: LocalizedText;
  readonly text: LocalizedText;
  /** A spell prepped over two adjacent breaches at once. */
  readonly touchesTwoBreaches?: boolean | undefined;
  /** Every player reveals the top card of their deck, then discards it or puts it back. */
  readonly revealsEveryDeck?: boolean | undefined;
}
