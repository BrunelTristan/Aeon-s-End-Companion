import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { BannedCardsRepository } from './BannedCardsRepository';

/** Lists the banned cards, in catalogue order. */
export class GetBannedCards {
  private readonly catalog: CatalogReader;
  private readonly banned: BannedCardsRepository;

  constructor(catalog: CatalogReader, banned: BannedCardsRepository) {
    this.catalog = catalog;
    this.banned = banned;
  }

  async execute(): Promise<SupplyCard[]> {
    const [catalog, banned] = await Promise.all([this.catalog.read(), this.banned.load()]);
    return catalog.cards.filter(({ id }) => banned.has(id));
  }
}
