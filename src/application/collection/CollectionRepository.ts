import type { Collection } from '@domain/collection/Collection';

/** Where the player's collection is kept on the device. */
export interface CollectionRepository {
  /** Returns null when no collection was ever saved: the app is opened for the first time. */
  load(): Promise<Collection | null>;
  save(collection: Collection): Promise<void>;
}
