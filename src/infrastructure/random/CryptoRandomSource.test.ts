import { describe, expect, it } from 'vitest';
import { CryptoRandomSource } from './CryptoRandomSource';

describe('CryptoRandomSource', () => {
  it('returns numbers in [0, 1)', () => {
    const random = new CryptoRandomSource();
    for (let i = 0; i < 1000; i++) {
      const value = random.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('does not return a constant', () => {
    const random = new CryptoRandomSource();
    const values = new Set(Array.from({ length: 20 }, () => random.next()));
    expect(values.size).toBeGreaterThan(1);
  });
});
