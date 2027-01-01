/** Checks on the data read back from the device, which can be damaged or from another version. */

/** Whether a value is of some type. */
export type Check<T> = (value: unknown) => value is T;

export const isObject: Check<Readonly<Record<string, unknown>>> = (
  value,
): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isString: Check<string> = (value): value is string => typeof value === 'string';

export const isOneOf =
  <T>(values: readonly T[]): Check<T> =>
  (value): value is T =>
    values.some((each) => each === value);

export const isNullOr =
  <T>(isValue: Check<T>): Check<T | null> =>
  (value): value is T | null =>
    value === null || isValue(value);

export const isListOf =
  <T>(isItem: Check<T>): Check<readonly T[]> =>
  (value): value is readonly T[] =>
    Array.isArray(value) && value.every(isItem);

/** The value, or another one when it is not what was expected. */
export const validOr = <T>(value: unknown, isValid: Check<T>, fallback: T): T =>
  isValid(value) ? value : fallback;
