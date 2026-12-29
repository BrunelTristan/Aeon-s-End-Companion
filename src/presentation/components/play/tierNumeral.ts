import type { DeckTier } from '@domain/battle/NemesisDeck';

/** The tiers as printed on the back of the cards. */
const NUMERALS: Readonly<Record<DeckTier, string>> = { 1: 'I', 2: 'II', 3: 'III' };

export const tierNumeral = (tier: DeckTier): string => NUMERALS[tier];
