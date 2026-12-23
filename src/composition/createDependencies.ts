import type { AppDependencies } from '@application/AppDependencies';
import { createUseCases } from './createUseCases';
import { JsonCatalogRepository } from '@infrastructure/catalog/JsonCatalogRepository';
import { CryptoRandomSource } from '@infrastructure/random/CryptoRandomSource';
import { LocalStorageBannedCardsRepository } from '@infrastructure/storage/LocalStorageBannedCardsRepository';
import { LocalStorageCollectionRepository } from '@infrastructure/storage/LocalStorageCollectionRepository';
import { LocalStorageSetupChoicesRepository } from '@infrastructure/storage/LocalStorageSetupChoicesRepository';

/** Composition root: the only place that picks concrete adapters for the application's ports. */
export function createDependencies(): AppDependencies {
  return createUseCases({
    catalog: new JsonCatalogRepository(),
    collections: new LocalStorageCollectionRepository(),
    bannedCards: new LocalStorageBannedCardsRepository(),
    setupChoices: new LocalStorageSetupChoicesRepository(),
    random: new CryptoRandomSource(),
  });
}
