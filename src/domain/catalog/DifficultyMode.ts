/**
 * How hard the players want the game, in the words of the rulebook: `normal` follows the board of the
 * nemesis as written, `expert` adds its increased difficulty. Not to be confused with the difficulty
 * of a nemesis, from 1 to 10.
 */
export const DIFFICULTY_MODES = ['normal', 'expert'] as const;
export type DifficultyMode = (typeof DIFFICULTY_MODES)[number];

export const DEFAULT_DIFFICULTY_MODE: DifficultyMode = 'normal';

/** A part of the rules that depends on the mode: most of the time, a number. */
export type ByDifficultyMode<Value = number> = Readonly<Record<DifficultyMode, Value>>;

/** The mode with this id, or the default one when it is unknown or missing. */
export const findDifficultyMode = (id: string | undefined): DifficultyMode =>
  DIFFICULTY_MODES.find((mode) => mode === id) ?? DEFAULT_DIFFICULTY_MODE;
