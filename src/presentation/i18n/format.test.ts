import { describe, expect, it } from 'vitest';
import { format } from './format';

describe('format', () => {
  it('fills placeholders', () => {
    expect(format('Player {n} of {total}', { n: 2, total: 4 })).toBe('Player 2 of 4');
  });

  it('leaves unknown placeholders as they are', () => {
    expect(format('Cost {value}', {})).toBe('Cost {value}');
  });
});
