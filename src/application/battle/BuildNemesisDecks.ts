import type { CatalogReader } from '@application/catalog/CatalogReader';
import type { CollectionRepository } from '@application/collection/CollectionRepository';
import {
  buildNemesisDecks,
  type NemesisDeck,
  type NemesisDeckFailure,
} from '@domain/battle/NemesisDeck';
import { Collection } from '@domain/collection/Collection';
import { ownedBasicNemesisCards } from '@domain/collection/OwnedContent';
import type { GameSetup } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { Result } from '@domain/shared/Result';

/** Builds the deck of the drawn nemesis (two decks for some), with basic cards of the owned boxes. */
export class BuildNemesisDecks {
  private readonly catalog: CatalogReader;
  private readonly collections: CollectionRepository;
  private readonly random: RandomSource;

  constructor(catalog: CatalogReader, collections: CollectionRepository, random: RandomSource) {
    this.catalog = catalog;
    this.collections = collections;
    this.random = random;
  }

  async execute({
    nemesis,
    choices,
  }: GameSetup): Promise<Result<readonly NemesisDeck[], NemesisDeckFailure>> {
    const [catalog, collection] = await Promise.all([this.catalog.read(), this.collections.load()]);
    return buildNemesisDecks(
      catalog.nemesisCards.filter(({ nemesisId }) => nemesisId === nemesis.id),
      ownedBasicNemesisCards(catalog, collection ?? Collection.empty()),
      choices.playerCount,
      this.random,
    );
  }
}
