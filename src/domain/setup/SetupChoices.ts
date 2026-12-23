import type { OwnedContent } from '@domain/collection/OwnedContent';
import { findPreset, RANDOM_PRESET_ID } from '@domain/market/marketPresets';
import { findDifficultyFilter, type DifficultyFilterId } from './difficulty';

export const MAX_PLAYERS = 4;
export const PLAYER_COUNTS = [1, 2, 3, 4] as const;
export type PlayerCount = (typeof PLAYER_COUNTS)[number];

/**
 * What the players want before drawing: kept from one game to the next.
 * `null` means "draw at random". `mageIds` always has one entry per possible player, so lowering
 * and raising the player count keeps the choices of the hidden slots.
 */
export interface SetupChoices {
  readonly playerCount: PlayerCount;
  readonly presetId: string;
  readonly nemesisId: string | null;
  readonly difficulty: DifficultyFilterId;
  readonly mageIds: readonly (string | null)[];
}

export const DEFAULT_SETUP_CHOICES: SetupChoices = {
  playerCount: 2,
  presetId: RANDOM_PRESET_ID,
  nemesisId: null,
  difficulty: 'any',
  mageIds: Array.from({ length: MAX_PLAYERS }, () => null),
};

export const withPlayerCount = (choices: SetupChoices, playerCount: PlayerCount): SetupChoices => ({
  ...choices,
  playerCount,
});

export const withPreset = (choices: SetupChoices, presetId: string): SetupChoices => ({
  ...choices,
  presetId: findPreset(presetId).id,
});

export const withNemesis = (choices: SetupChoices, nemesisId: string | null): SetupChoices => ({
  ...choices,
  nemesisId,
});

/** Picking a difficulty means the nemesis will be drawn at random within it. */
export const withDifficulty = (
  choices: SetupChoices,
  difficulty: DifficultyFilterId,
): SetupChoices => ({ ...choices, difficulty, nemesisId: null });

/** Gives a mage to a player. A mage plays once: another player who had it goes back to random. */
export function withMage(choices: SetupChoices, slot: number, mageId: string | null): SetupChoices {
  return {
    ...choices,
    mageIds: choices.mageIds.map((current, index) => {
      if (index === slot) return mageId;
      return mageId !== null && current === mageId ? null : current;
    }),
  };
}

/** The mage choices of the players who take part. */
export const activeMageChoices = (choices: SetupChoices): readonly (string | null)[] =>
  choices.mageIds.slice(0, choices.playerCount);

const isPlayerCount = (value: number): value is PlayerCount =>
  (PLAYER_COUNTS as readonly number[]).includes(value);

/**
 * Repairs saved choices against the current collection: a nemesis or mage that is no longer owned,
 * an unknown preset or difficulty, or a duplicated mage goes back to its default.
 */
export function sanitizeChoices(choices: SetupChoices, owned: OwnedContent): SetupChoices {
  const nemesisIds = new Set(owned.nemeses.map(({ id }) => id));
  const mageIds = new Set(owned.mages.map(({ id }) => id));
  const seen = new Set<string>();
  return {
    playerCount: isPlayerCount(choices.playerCount)
      ? choices.playerCount
      : DEFAULT_SETUP_CHOICES.playerCount,
    presetId: findPreset(choices.presetId).id,
    nemesisId:
      choices.nemesisId !== null && nemesisIds.has(choices.nemesisId) ? choices.nemesisId : null,
    difficulty: findDifficultyFilter(choices.difficulty).id,
    mageIds: Array.from({ length: MAX_PLAYERS }, (_, index) => {
      const id = choices.mageIds[index] ?? null;
      if (id === null || !mageIds.has(id) || seen.has(id)) return null;
      seen.add(id);
      return id;
    }),
  };
}
