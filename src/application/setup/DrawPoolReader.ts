import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { CollectionRepository } from '@application/collection/CollectionRepository';
import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import { Collection } from '@domain/collection/Collection';
import { ownedContent } from '@domain/collection/OwnedContent';
import { withoutBanned } from '@domain/market/bannedCards';
import type { DrawPool } from '@domain/setup/GameSetup';

/** Gathers what a draw may use: the owned content, without banned cards. Shared by the setup use cases. */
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
    const [catalog, collection, banned] = await Promise.all([
      this.catalog.read(),
      this.collections.load(),
      this.banned.load(),
    ]);
    const owned = ownedContent(catalog, collection ?? Collection.empty());
    return { ...owned, cards: withoutBanned(owned.cards, banned) };
  }
}
