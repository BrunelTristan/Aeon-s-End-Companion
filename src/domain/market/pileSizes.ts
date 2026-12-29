import type { CardType } from '@domain/catalog/SupplyCard';

/** Copies of its card that a full market pile holds. */
export const PILE_SIZES: Readonly<Record<CardType, number>> = { gem: 7, relic: 5, spell: 5 };
