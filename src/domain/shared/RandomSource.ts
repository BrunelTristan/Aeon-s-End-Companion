/**
 * Source of randomness. Game rules receive it as a parameter so that tests can make them deterministic.
 */
export interface RandomSource {
  /** Returns a number in the range [0, 1). */
  next(): number;
}
