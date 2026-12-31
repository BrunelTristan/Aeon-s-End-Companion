import {
  drawableCards,
  redrawMarketPile,
  type GameSetup,
  type SetupFailure,
} from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { Result } from '@domain/shared/Result';
import type { DrawPoolReader } from './DrawPoolReader';

/** Replaces one market pile of a drawn game with another card for the same slot. */
export class RedrawMarketPile {
  private readonly pool: DrawPoolReader;
  private readonly random: RandomSource;

  constructor(pool: DrawPoolReader, random: RandomSource) {
    this.pool = pool;
    this.random = random;
  }

  async execute(setup: GameSetup, index: number): Promise<Result<GameSetup, SetupFailure>> {
    const cards = drawableCards(await this.pool.read());
    return redrawMarketPile(setup, index, cards, this.random);
  }
}
