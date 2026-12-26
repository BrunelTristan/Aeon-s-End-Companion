import type { LocalizedText } from '@domain/shared/Language';
import { CARD_TYPES } from './SupplyCard';

/** Every type printed on mage cards; those after the supply types only exist on side cards. */
export const MAGE_CARD_TYPES = [...CARD_TYPES, 'ability', 'minion', 'treasure', 'upgrade'] as const;
export type MageCardType = (typeof MAGE_CARD_TYPES)[number];

/**
 * A unique card: only the mages it names can use it. `text` uses the markup described in
 * SupplyCard.ts.
 */
export interface MageCard {
  readonly id: string;
  /**
   * The mages who use this card, at least one: Ilya and Kel share Entwined Amethyst. The card is in
   * the box of each of them, which can differ: Mazra's Studies is printed in two boxes.
   */
  readonly mageIds: readonly string[];
  readonly type: MageCardType;
  /**
   * A card that does not start in the hand or deck of its mage, such as the swap zone of Auren or
   * the facet deck of Alcheia.
   */
  readonly side?: boolean | undefined;
  readonly name: LocalizedText;
  readonly text: LocalizedText;
  /** In aether, except for upgrades: Stake pays them with Knowledge. Treasures and minions have none. */
  readonly cost?: number | undefined;
  /** Starting life of a minion. */
  readonly health?: number | undefined;
  /** Level of a treasure. */
  readonly level?: number | undefined;
}
