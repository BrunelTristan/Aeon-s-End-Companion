import type { CatalogReader } from '@application/catalog/CatalogReader';
import { startBattle, type Battle } from '@domain/battle/Battle';
import type { GameSetup } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { BuildNemesisDecks } from './BuildNemesisDecks';

/**
 * Starts playing a drawn game. The app manages the nemesis deck when it can build a single one. The
 * players use their own cards for a nemesis with two decks, or with too few basic cards owned.
 */
export class StartGame {
  private readonly catalog: CatalogReader;
  private readonly nemesisDecks: BuildNemesisDecks;
  private readonly random: RandomSource;

  constructor(catalog: CatalogReader, nemesisDecks: BuildNemesisDecks, random: RandomSource) {
    this.catalog = catalog;
    this.nemesisDecks = nemesisDecks;
    this.random = random;
  }

  async execute(setup: GameSetup): Promise<Battle> {
    const [built, { nemesisCards }] = await Promise.all([
      this.nemesisDecks.execute(setup),
      this.catalog.read(),
    ]);
    const [deck, ...others] = built.ok ? built.value : [];
    const { id, sideDeck, sidePile } = setup.nemesis;
    return startBattle(
      setup,
      this.random,
      deck && others.length === 0 ? deck.cards : null,
      nemesisCards.filter(
        ({ nemesisId, type }) =>
          nemesisId === id && (type === sideDeck?.type || type === sidePile?.type),
      ),
    );
  }
}
