import type { Collection } from '@domain/collection/Collection';
import type { CollectionRepository } from './CollectionRepository';

/** Returns the saved collection, or null on first launch. */
export class GetCollection {
  private readonly collections: CollectionRepository;

  constructor(collections: CollectionRepository) {
    this.collections = collections;
  }

  execute(): Promise<Collection | null> {
    return this.collections.load();
  }
}
