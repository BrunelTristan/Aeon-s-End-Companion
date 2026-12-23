import type { Expansion } from './Expansion';
import type { Mage } from './Mage';
import type { Nemesis } from './Nemesis';
import type { SupplyCard } from './SupplyCard';

/** Everything the game boxes contain that setup needs. Expansions are listed by wave, standalone first. */
export interface Catalog {
  readonly expansions: readonly Expansion[];
  readonly cards: readonly SupplyCard[];
  readonly mages: readonly Mage[];
  readonly nemeses: readonly Nemesis[];
}
