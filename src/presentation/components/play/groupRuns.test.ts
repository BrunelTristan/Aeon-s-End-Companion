import { describe, expect, it } from 'vitest';
import { groupRuns } from './groupRuns';

describe('groupRuns', () => {
  it('only groups the copies that follow each other', () => {
    expect(groupRuns(['Jade', 'Jade', 'Ruby', 'Jade'])).toEqual([
      { cardId: 'Jade', from: 0, count: 2 },
      { cardId: 'Ruby', from: 2, count: 1 },
      { cardId: 'Jade', from: 3, count: 1 },
    ]);
  });

  it('has nothing for an empty pile', () => {
    expect(groupRuns([])).toEqual([]);
  });
});
