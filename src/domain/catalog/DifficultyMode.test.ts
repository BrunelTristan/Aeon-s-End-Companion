import { describe, expect, it } from 'vitest';
import { DIFFICULTY_MODES, findDifficultyMode } from './DifficultyMode';

describe('findDifficultyMode', () => {
  it('finds every mode, and falls back to the normal one', () => {
    for (const mode of DIFFICULTY_MODES) expect(findDifficultyMode(mode)).toBe(mode);
    expect(findDifficultyMode('nightmare')).toBe('normal');
    expect(findDifficultyMode(undefined)).toBe('normal');
  });
});
