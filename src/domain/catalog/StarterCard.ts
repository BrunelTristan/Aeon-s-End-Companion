import type { SupplyCard } from './SupplyCard';

/**
 * A card that every mage can start with: Crystal and Spark. It is printed in many boxes, and is not
 * in the market. `text` uses the markup described in SupplyCard.ts.
 */
export type StarterCard = Omit<SupplyCard, 'expansionId'>;
