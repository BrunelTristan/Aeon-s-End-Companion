import type { CollectionRepository } from '@application/collection/CollectionRepository';
import { Collection } from '@domain/collection/Collection';
import { JsonStorage } from './JsonStorage';
import { isListOf, isObject, isString } from './savedData';

interface SavedCollection {
  readonly version: 1;
  readonly expansionIds: readonly string[];
}

const parse = (data: unknown): SavedCollection | null =>
  isObject(data) && data.version === 1 && isListOf(isString)(data.expansionIds)
    ? { version: 1, expansionIds: data.expansionIds }
    : null;

/** Keeps the collection in this browser's localStorage. */
export class LocalStorageCollectionRepository implements CollectionRepository {
  private readonly entry: JsonStorage<SavedCollection>;

  constructor(storage: Storage = localStorage) {
    this.entry = new JsonStorage('aec-collection', parse, storage);
  }

  load(): Promise<Collection | null> {
    const saved = this.entry.read();
    return Promise.resolve(saved ? Collection.of(saved.expansionIds) : null);
  }

  save(collection: Collection): Promise<void> {
    this.entry.write({ version: 1, expansionIds: [...collection.expansionIds] });
    return Promise.resolve();
  }
}
