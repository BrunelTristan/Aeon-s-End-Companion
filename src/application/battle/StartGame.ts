import { startBattle, type Battle } from '@domain/battle/Battle';
import type { GameSetup } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { BuildNemesisDecks } from './BuildNemesisDecks';

/**
 * Starts playing a drawn game. The app manages the nemesis deck when it can build a single one. The
 * players use their own cards for a nemesis with two decks, or with too few basic cards owned.
 */
export class StartGame {
  private readonly nemesisDecks: BuildNemesisDecks;
  private readonly random: RandomSource;

  constructor(nemesisDecks: BuildNemesisDecks, random: RandomSource) {
    this.nemesisDecks = nemesisDecks;
    this.random = random;
  }

  async execute(setup: GameSetup): Promise<Battle> {
    const built = await this.nemesisDecks.execute(setup);
    const [deck, ...others] = built.ok ? built.value : [];
    return startBattle(setup, this.random, deck && others.length === 0 ? deck.cards : null);
  }
}
