import type { Collection } from '@domain/collection/Collection';
import type { CollectionRepository } from './CollectionRepository';

/** Saves the boxes the player owns. */
export class SaveCollection {
  private readonly collections: CollectionRepository;

  constructor(collections: CollectionRepository) {
    this.collections = collections;
  }

  execute(collection: Collection): Promise<void> {
    return this.collections.save(collection);
  }
}
