import type { SetupChoices } from '@domain/setup/SetupChoices';

/** Where the choices of the last game are kept, to prefill the next one. */
export interface SetupChoicesRepository {
  /** Returns null when no game was drawn yet. Values may be outdated: sanitize them before use. */
  load(): Promise<SetupChoices | null>;
  save(choices: SetupChoices): Promise<void>;
}
