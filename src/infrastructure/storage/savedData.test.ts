import { describe, expect, it } from 'vitest';
import { isListOf, isNullOr, isObject, isOneOf, isString, validOr } from './savedData';

describe('savedData', () => {
  it.each([
    ['an object', isObject, {}, [null, [], 'x', 1, undefined]],
    ['a text', isString, '', [null, 1, {}, undefined]],
    ['one of some values', isOneOf([1, 2]), 2, [3, '2', null, undefined]],
    ['a text or null', isNullOr(isString), null, [1, undefined]],
    ['a list of texts', isListOf(isString), ['a', 'b'], [['a', 1], 'a', { 0: 'a' }, null]],
  ])('recognises %s', (_, isValid, valid, others) => {
    expect(isValid(valid)).toBe(true);
    for (const other of others) expect(isValid(other)).toBe(false);
  });

  it('replaces what is not valid', () => {
    expect(validOr('a', isString, 'b')).toBe('a');
    expect(validOr(1, isString, 'b')).toBe('b');
  });
});
