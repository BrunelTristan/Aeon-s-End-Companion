import { describe, expect, it } from 'vitest';
import { constantRandom } from '../../test/catalogFixtures';
import { pickOne } from './pickOne';

describe('pickOne', () => {
  it('maps the random number onto the list', () => {
    expect(pickOne(['a', 'b', 'c'], constantRandom(0))).toBe('a');
    expect(pickOne(['a', 'b', 'c'], constantRandom(0.5))).toBe('b');
    expect(pickOne(['a', 'b', 'c'], constantRandom(0.999))).toBe('c');
  });

  it('returns undefined for an empty list', () => {
    expect(pickOne([], constantRandom(0.5))).toBeUndefined();
  });
});
