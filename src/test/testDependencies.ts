import type { AppDependencies } from '@application/AppDependencies';
import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { LocalizedCatalogReader } from '@application/catalog/LocalizedCatalogReader';
import { createUseCases } from '@composition/createUseCases';
import type { Catalog } from '@domain/catalog/Catalog';
import type { Collection } from '@domain/collection/Collection';
import type { RandomSource } from '@domain/shared/RandomSource';
import { constantRandom, testCatalog } from './catalogFixtures';
import {
  InMemoryBannedCardsRepository,
  InMemoryCollectionRepository,
  InMemorySetupChoicesRepository,
  StaticCatalogReader,
} from './fakes';

/** Real use cases over in-memory ports, for UI tests. */
export function createTestDependencies(
  options: {
    catalog?: Catalog;
    catalogReader?: CatalogReader & LocalizedCatalogReader;
    collection?: Collection | null;
    random?: RandomSource;
  } = {},
) {
  const ports = {
    catalog: options.catalogReader ?? new StaticCatalogReader(options.catalog ?? testCatalog()),
    collections: new InMemoryCollectionRepository(options.collection ?? null),
    bannedCards: new InMemoryBannedCardsRepository(),
    setupChoices: new InMemorySetupChoicesRepository(),
    random: options.random ?? constantRandom(0.5),
  };
  const dependencies: AppDependencies = createUseCases(ports);
  return { dependencies, ports };
}
