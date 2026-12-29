import type { Expansion } from './Expansion';
import type { Mage } from './Mage';
import type { MageCard } from './MageCard';
import type { Nemesis } from './Nemesis';
import type { NemesisCard } from './NemesisCard';
import type { StarterCard } from './StarterCard';
import type { SupplyCard } from './SupplyCard';

/** Everything the game boxes contain that setup and play need. Expansions are listed by wave, standalone first. */
export interface Catalog {
  readonly expansions: readonly Expansion[];
  readonly cards: readonly SupplyCard[];
  readonly mages: readonly Mage[];
  readonly starterCards: readonly StarterCard[];
  /** Unique cards, in the order of the first mage who uses them. */
  readonly mageCards: readonly MageCard[];
  readonly nemeses: readonly Nemesis[];
  /** Basic cards of every box, then the own cards of each nemesis. */
  readonly nemesisCards: readonly NemesisCard[];
}
