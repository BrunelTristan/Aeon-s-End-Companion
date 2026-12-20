import { describe, expect, it } from 'vitest';
import type { RandomSource } from './RandomSource';
import { shuffle } from './shuffle';

const constantRandom = (value: number): RandomSource => ({ next: () => value });

describe('shuffle', () => {
  it('keeps every item exactly once', () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffle(items, constantRandom(0.42));
    expect([...result].sort()).toEqual(items);
  });

  it('does not modify the input', () => {
    const items = [1, 2, 3];
    shuffle(items, constantRandom(0));
    expect(items).toEqual([1, 2, 3]);
  });

  it('is deterministic for a given random source', () => {
    // Always 0: each step swaps position i with position 0.
    expect(shuffle([1, 2, 3], constantRandom(0))).toEqual([2, 3, 1]);
    // Just below 1: each step swaps position i with itself.
    expect(shuffle([1, 2, 3], constantRandom(0.999))).toEqual([1, 2, 3]);
  });

  it('handles empty and single-item lists', () => {
    expect(shuffle([], constantRandom(0.5))).toEqual([]);
    expect(shuffle(['solo'], constantRandom(0.5))).toEqual(['solo']);
  });
});
