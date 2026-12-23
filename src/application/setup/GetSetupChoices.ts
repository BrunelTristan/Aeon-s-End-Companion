import {
  DEFAULT_SETUP_CHOICES,
  sanitizeChoices,
  type SetupChoices,
} from '@domain/setup/SetupChoices';
import type { DrawPoolReader } from './DrawPoolReader';
import type { SetupChoicesRepository } from './SetupChoicesRepository';

/** Prefills the Prepare screen with the choices of the last game, or the defaults. */
export class GetSetupChoices {
  private readonly choices: SetupChoicesRepository;
  private readonly pool: DrawPoolReader;

  constructor(choices: SetupChoicesRepository, pool: DrawPoolReader) {
    this.choices = choices;
    this.pool = pool;
  }

  async execute(): Promise<SetupChoices> {
    const [saved, pool] = await Promise.all([this.choices.load(), this.pool.read()]);
    return sanitizeChoices(saved ?? DEFAULT_SETUP_CHOICES, pool);
  }
}
