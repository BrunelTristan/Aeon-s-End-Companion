import { redrawMage, type GameSetup, type SetupFailure } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { Result } from '@domain/shared/Result';
import type { DrawPoolReader } from './DrawPoolReader';

/** Draws another mage for one player of a drawn game. */
export class RedrawMage {
  private readonly pool: DrawPoolReader;
  private readonly random: RandomSource;

  constructor(pool: DrawPoolReader, random: RandomSource) {
    this.pool = pool;
    this.random = random;
  }

  async execute(setup: GameSetup, seat: number): Promise<Result<GameSetup, SetupFailure>> {
    return redrawMage(setup, seat, await this.pool.read(), this.random);
  }
}
