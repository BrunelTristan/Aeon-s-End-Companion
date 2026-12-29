import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { LocalizedCatalogReader } from '@application/catalog/LocalizedCatalogReader';
import type { CollectionRepository } from '@application/collection/CollectionRepository';
import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import type { SetupChoicesRepository } from '@application/setup/SetupChoicesRepository';
import type { Catalog } from '@domain/catalog/Catalog';
import type { Collection } from '@domain/collection/Collection';
import type { SetupChoices } from '@domain/setup/SetupChoices';

/** In-memory implementations of the application ports, for tests. */
export class StaticCatalogReader implements CatalogReader, LocalizedCatalogReader {
  private readonly catalog: Catalog;

  constructor(catalog: Catalog) {
    this.catalog = catalog;
  }

  read(): Promise<Catalog> {
    return Promise.resolve(this.catalog);
  }

  readIn(): Promise<Catalog> {
    return this.read();
  }
}

export class InMemoryCollectionRepository implements CollectionRepository {
  collection: Collection | null;

  constructor(collection: Collection | null = null) {
    this.collection = collection;
  }

  load(): Promise<Collection | null> {
    return Promise.resolve(this.collection);
  }

  save(collection: Collection): Promise<void> {
    this.collection = collection;
    return Promise.resolve();
  }
}

export class InMemoryBannedCardsRepository implements BannedCardsRepository {
  cardIds: ReadonlySet<string>;

  constructor(cardIds: ReadonlySet<string> = new Set()) {
    this.cardIds = cardIds;
  }

  load(): Promise<ReadonlySet<string>> {
    return Promise.resolve(this.cardIds);
  }

  save(cardIds: ReadonlySet<string>): Promise<void> {
    this.cardIds = new Set(cardIds);
    return Promise.resolve();
  }
}

export class InMemorySetupChoicesRepository implements SetupChoicesRepository {
  choices: SetupChoices | null;

  constructor(choices: SetupChoices | null = null) {
    this.choices = choices;
  }

  load(): Promise<SetupChoices | null> {
    return Promise.resolve(this.choices);
  }

  save(choices: SetupChoices): Promise<void> {
    this.choices = choices;
    return Promise.resolve();
  }
}
