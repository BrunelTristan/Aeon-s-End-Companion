import { describe, expect, it } from 'vitest';
import { DIFFICULTY_FILTERS, findDifficultyFilter, isWithin } from './difficulty';

describe('difficulty filters', () => {
  it('cover every difficulty from 1 to 10 with "any"', () => {
    const any = findDifficultyFilter('any');
    for (let difficulty = 1; difficulty <= 10; difficulty++)
      expect(isWithin(any, difficulty)).toBe(true);
  });

  it('split difficulties into easy, medium and hard without gaps or overlaps', () => {
    const ranges = DIFFICULTY_FILTERS.filter(({ id }) => id !== 'any');
    for (let difficulty = 1; difficulty <= 10; difficulty++) {
      expect(ranges.filter((range) => isWithin(range, difficulty))).toHaveLength(1);
    }
  });

  it('falls back to "any" for an unknown id', () => {
    expect(findDifficultyFilter('nightmare').id).toBe('any');
    expect(findDifficultyFilter('hard').id).toBe('hard');
  });
});
