import type { SetupChoices } from '@domain/setup/SetupChoices';
import type { SetupChoicesRepository } from './SetupChoicesRepository';

/** Remembers the choices as soon as they change, so nothing is lost when leaving the screen. */
export class SaveSetupChoices {
  private readonly choices: SetupChoicesRepository;

  constructor(choices: SetupChoicesRepository) {
    this.choices = choices;
  }

  execute(choices: SetupChoices): Promise<void> {
    return this.choices.save(choices);
  }
}
