const NUMERALS = ['I', 'II', 'III', 'IV'];

/** The number printed on a breach, given its index. */
export const breachNumeral = (index: number): string => NUMERALS[index] ?? String(index + 1);

/** The numbers of two breaches, for a text that names both. */
export const pairNumerals = ([first, second]: readonly [number, number]) => ({
  breach: breachNumeral(first),
  next: breachNumeral(second),
});
