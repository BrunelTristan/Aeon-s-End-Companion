import type { RandomSource } from './RandomSource';

/** Returns one item at random, or undefined for an empty list. */
export function pickOne<T>(items: readonly T[], random: RandomSource): T | undefined {
  return items[Math.floor(random.next() * items.length)];
}
