import { startBattle, type Battle } from '@domain/battle/Battle';
import type { GameSetup } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Starts playing a drawn game. */
export class StartGame {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(setup: GameSetup): Battle {
    return startBattle(setup, this.random);
  }
}
