import type { Expansion } from './Expansion';
import type { Mage } from './Mage';
import type { Nemesis } from './Nemesis';
import type { NemesisCard } from './NemesisCard';
import type { SupplyCard } from './SupplyCard';

/** Everything the game boxes contain that setup and play need. Expansions are listed by wave, standalone first. */
export interface Catalog {
  readonly expansions: readonly Expansion[];
  readonly cards: readonly SupplyCard[];
  readonly mages: readonly Mage[];
  readonly nemeses: readonly Nemesis[];
  /** Basic cards of every box, then the own cards of each nemesis. */
  readonly nemesisCards: readonly NemesisCard[];
}
