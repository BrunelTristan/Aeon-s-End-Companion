/** Nemesis difficulty filters for a random draw. Difficulty goes from 1 to 10. */
export const DIFFICULTY_FILTERS = [
  { id: 'any', min: 1, max: 10 },
  { id: 'easy', min: 1, max: 4 },
  { id: 'medium', min: 5, max: 6 },
  { id: 'hard', min: 7, max: 10 },
] as const;

export type DifficultyFilter = (typeof DIFFICULTY_FILTERS)[number];
export type DifficultyFilterId = DifficultyFilter['id'];

export function findDifficultyFilter(id: string): DifficultyFilter {
  return DIFFICULTY_FILTERS.find((filter) => filter.id === id) ?? DIFFICULTY_FILTERS[0];
}

export function isWithin(filter: DifficultyFilter, difficulty: number): boolean {
  return difficulty >= filter.min && difficulty <= filter.max;
}
