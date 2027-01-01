import type { SetupChoicesRepository } from '@application/setup/SetupChoicesRepository';
import { DIFFICULTY_MODES } from '@domain/catalog/DifficultyMode';
import { DIFFICULTY_FILTERS } from '@domain/setup/difficulty';
import {
  DEFAULT_SETUP_CHOICES,
  PLAYER_COUNTS,
  type SetupChoices,
} from '@domain/setup/SetupChoices';
import { JsonStorage } from './JsonStorage';
import { isListOf, isNullOr, isObject, isOneOf, isString, validOr } from './savedData';

interface SavedSetupChoices {
  readonly version: 1;
  readonly choices: SetupChoices;
}

const isId = isNullOr(isString);

/** A choice that is missing or not valid any more goes back to its default, without losing the others. */
function parse(data: unknown): SavedSetupChoices | null {
  if (!isObject(data) || data.version !== 1 || !isObject(data.choices)) return null;
  const { choices } = data;
  const defaults = DEFAULT_SETUP_CHOICES;
  return {
    version: 1,
    choices: {
      playerCount: validOr(choices.playerCount, isOneOf(PLAYER_COUNTS), defaults.playerCount),
      presetId: validOr(choices.presetId, isString, defaults.presetId),
      nemesisId: validOr(choices.nemesisId, isId, null),
      difficulty: validOr(
        choices.difficulty,
        isOneOf(DIFFICULTY_FILTERS.map(({ id }) => id)),
        defaults.difficulty,
      ),
      difficultyMode: validOr(
        choices.difficultyMode,
        isOneOf(DIFFICULTY_MODES),
        defaults.difficultyMode,
      ),
      mageIds: validOr(choices.mageIds, isListOf(isId), defaults.mageIds),
    },
  };
}

/** Keeps the choices of the last game in this browser's localStorage. */
export class LocalStorageSetupChoicesRepository implements SetupChoicesRepository {
  private readonly entry: JsonStorage<SavedSetupChoices>;

  constructor(storage: Storage = localStorage) {
    this.entry = new JsonStorage('aec-setup-choices', parse, storage);
  }

  load(): Promise<SetupChoices | null> {
    return Promise.resolve(this.entry.read()?.choices ?? null);
  }

  save(choices: SetupChoices): Promise<void> {
    this.entry.write({ version: 1, choices });
    return Promise.resolve();
  }
}
