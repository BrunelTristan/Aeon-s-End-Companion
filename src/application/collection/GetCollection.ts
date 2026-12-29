import { Collection } from '@domain/collection/Collection';
import type { CollectionRepository } from './CollectionRepository';

/** Returns the saved collection, empty until the player chooses boxes. */
export class GetCollection {
  private readonly collections: CollectionRepository;

  constructor(collections: CollectionRepository) {
    this.collections = collections;
  }

  async execute(): Promise<Collection> {
    return (await this.collections.load()) ?? Collection.empty();
  }
}
