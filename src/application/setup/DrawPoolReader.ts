import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { CollectionRepository } from '@application/collection/CollectionRepository';
import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import { Collection } from '@domain/collection/Collection';
import { ownedContent } from '@domain/collection/OwnedContent';
import type { DrawPool } from '@domain/setup/GameSetup';

/** Gathers what a draw needs: the owned content and the banned cards. Shared by the setup use cases. */
export class DrawPoolReader {
  private readonly catalog: CatalogReader;
  private readonly collections: CollectionRepository;
  private readonly banned: BannedCardsRepository;

  constructor(
    catalog: CatalogReader,
    collections: CollectionRepository,
    banned: BannedCardsRepository,
  ) {
    this.catalog = catalog;
    this.collections = collections;
    this.banned = banned;
  }

  async read(): Promise<DrawPool> {
    const [catalog, collection, bannedIds] = await Promise.all([
      this.catalog.read(),
      this.collections.load(),
      this.banned.load(),
    ]);
    return { ...ownedContent(catalog, collection ?? Collection.empty()), bannedIds };
  }
}
