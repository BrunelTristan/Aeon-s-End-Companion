import { z } from '@infrastructure/shared/zod';
import type { SetupChoicesRepository } from '@application/setup/SetupChoicesRepository';
import { DIFFICULTY_MODES } from '@domain/catalog/DifficultyMode';
import { DIFFICULTY_FILTERS } from '@domain/setup/difficulty';
import {
  DEFAULT_SETUP_CHOICES,
  PLAYER_COUNTS,
  type SetupChoices,
} from '@domain/setup/SetupChoices';
import { JsonStorage } from './JsonStorage';

const schema = z.object({
  version: z.literal(1),
  choices: z.object({
    playerCount: z
      .union(PLAYER_COUNTS.map((count) => z.literal(count)))
      .catch(DEFAULT_SETUP_CHOICES.playerCount),
    presetId: z.string().catch(DEFAULT_SETUP_CHOICES.presetId),
    nemesisId: z.string().nullable().catch(null),
    difficulty: z
      .enum(DIFFICULTY_FILTERS.map(({ id }) => id))
      .catch(DEFAULT_SETUP_CHOICES.difficulty),
    difficultyMode: z.enum(DIFFICULTY_MODES).catch(DEFAULT_SETUP_CHOICES.difficultyMode),
    mageIds: z.array(z.string().nullable()).catch([...DEFAULT_SETUP_CHOICES.mageIds]),
  }),
});

/** Keeps the choices of the last game in this browser's localStorage. */
export class LocalStorageSetupChoicesRepository implements SetupChoicesRepository {
  private readonly entry: JsonStorage<z.infer<typeof schema>>;

  constructor(storage: Storage = localStorage) {
    this.entry = new JsonStorage('aec-setup-choices', schema, storage);
  }

  load(): Promise<SetupChoices | null> {
    return Promise.resolve(this.entry.read()?.choices ?? null);
  }

  save(choices: SetupChoices): Promise<void> {
    this.entry.write({ version: 1, choices: { ...choices, mageIds: [...choices.mageIds] } });
    return Promise.resolve();
  }
}
