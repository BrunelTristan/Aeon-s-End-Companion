import { drawGameSetup, type GameSetup, type SetupFailure } from '@domain/setup/GameSetup';
import { sanitizeChoices, type SetupChoices } from '@domain/setup/SetupChoices';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { Result } from '@domain/shared/Result';
import type { DrawPoolReader } from './DrawPoolReader';
import type { SetupChoicesRepository } from './SetupChoicesRepository';

/** Draws a whole game from the choices, and remembers the choices for the next game. */
export class DrawGameSetup {
  private readonly pool: DrawPoolReader;
  private readonly choices: SetupChoicesRepository;
  private readonly random: RandomSource;

  constructor(pool: DrawPoolReader, choices: SetupChoicesRepository, random: RandomSource) {
    this.pool = pool;
    this.choices = choices;
    this.random = random;
  }

  async execute(choices: SetupChoices): Promise<Result<GameSetup, SetupFailure>> {
    const pool = await this.pool.read();
    const valid = sanitizeChoices(choices, pool);
    await this.choices.save(valid);
    return drawGameSetup(pool, valid, this.random);
  }
}
