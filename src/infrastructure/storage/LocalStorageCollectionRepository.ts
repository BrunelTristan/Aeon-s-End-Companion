import { z } from '@infrastructure/shared/zod';
import type { CollectionRepository } from '@application/collection/CollectionRepository';
import { Collection } from '@domain/collection/Collection';
import { JsonStorage } from './JsonStorage';

const schema = z.object({ version: z.literal(1), expansionIds: z.array(z.string()) });

/** Keeps the collection in this browser's localStorage. */
export class LocalStorageCollectionRepository implements CollectionRepository {
  private readonly entry: JsonStorage<z.infer<typeof schema>>;

  constructor(storage: Storage = localStorage) {
    this.entry = new JsonStorage('aec-collection', schema, storage);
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
