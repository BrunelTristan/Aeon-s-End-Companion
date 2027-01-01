import {
  DEFAULT_DIFFICULTY_MODE,
  findDifficultyMode,
  type DifficultyMode,
} from '@domain/catalog/DifficultyMode';
import type { OwnedContent } from '@domain/collection/OwnedContent';
import { findPreset, RANDOM_PRESET_ID } from '@domain/market/marketPresets';
import { findReadyMadeMarket, readyMadePiles } from '@domain/market/readyMadeMarkets';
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
  /** A market preset or a ready-made market. */
  readonly presetId: string;
  readonly nemesisId: string | null;
  /** Which nemeses can be drawn at random. */
  readonly difficulty: DifficultyFilterId;
  readonly difficultyMode: DifficultyMode;
  readonly mageIds: readonly (string | null)[];
}

export const DEFAULT_SETUP_CHOICES: SetupChoices = {
  playerCount: 2,
  presetId: RANDOM_PRESET_ID,
  nemesisId: null,
  difficulty: 'any',
  difficultyMode: DEFAULT_DIFFICULTY_MODE,
  mageIds: Array.from({ length: MAX_PLAYERS }, () => null),
};

export const withPlayerCount = (choices: SetupChoices, playerCount: PlayerCount): SetupChoices => ({
  ...choices,
  playerCount,
});

/**
 * A ready-made market brings the nemesis of its box, when it suggests one. Its mages are a team of
 * four: they only come with four players.
 */
export function withPreset(choices: SetupChoices, presetId: string): SetupChoices {
  const readyMade = findReadyMadeMarket(presetId);
  if (!readyMade) return { ...choices, presetId: findPreset(presetId).id };
  const { id, nemesisId = choices.nemesisId, mageIds } = readyMade;
  return {
    ...choices,
    presetId: id,
    nemesisId,
    mageIds: mageIds && choices.playerCount === mageIds.length ? mageIds : choices.mageIds,
  };
}

export const withNemesis = (choices: SetupChoices, nemesisId: string | null): SetupChoices => ({
  ...choices,
  nemesisId,
});

/** Picking a difficulty means the nemesis will be drawn at random within it. */
export const withDifficulty = (
  choices: SetupChoices,
  difficulty: DifficultyFilterId,
): SetupChoices => ({ ...choices, difficulty, nemesisId: null });

/** The nemesis stays the same: every one has an increased difficulty. */
export const withDifficultyMode = (
  choices: SetupChoices,
  difficultyMode: DifficultyMode,
): SetupChoices => ({ ...choices, difficultyMode });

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
 * an unknown preset or difficulty, a ready-made market with a card that is no longer owned, or a
 * duplicated mage goes back to its default.
 */
export function sanitizeChoices(choices: SetupChoices, owned: OwnedContent): SetupChoices {
  const nemesisIds = new Set(owned.nemeses.map(({ id }) => id));
  const mageIds = new Set(owned.mages.map(({ id }) => id));
  const seen = new Set<string>();
  const readyMade = findReadyMadeMarket(choices.presetId);
  return {
    playerCount: isPlayerCount(choices.playerCount)
      ? choices.playerCount
      : DEFAULT_SETUP_CHOICES.playerCount,
    presetId:
      readyMade && readyMadePiles(readyMade, owned.cards)
        ? readyMade.id
        : findPreset(choices.presetId).id,
    nemesisId:
      choices.nemesisId !== null && nemesisIds.has(choices.nemesisId) ? choices.nemesisId : null,
    difficulty: findDifficultyFilter(choices.difficulty).id,
    difficultyMode: findDifficultyMode(choices.difficultyMode),
    mageIds: Array.from({ length: MAX_PLAYERS }, (_, index) => {
      const id = choices.mageIds[index] ?? null;
      if (id === null || !mageIds.has(id) || seen.has(id)) return null;
      seen.add(id);
      return id;
    }),
  };
}
