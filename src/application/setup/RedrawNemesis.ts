import { redrawNemesis, type GameSetup, type SetupFailure } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { Result } from '@domain/shared/Result';
import type { DrawPoolReader } from './DrawPoolReader';

/** Draws another nemesis for a drawn game. */
export class RedrawNemesis {
  private readonly pool: DrawPoolReader;
  private readonly random: RandomSource;

  constructor(pool: DrawPoolReader, random: RandomSource) {
    this.pool = pool;
    this.random = random;
  }

  async execute(setup: GameSetup): Promise<Result<GameSetup, SetupFailure>> {
    return redrawNemesis(setup, await this.pool.read(), this.random);
  }
}
