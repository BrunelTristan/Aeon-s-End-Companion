import { describe, expect, it } from 'vitest';
import { tileNameSize } from './tileNameSize';

describe('tileNameSize', () => {
  it('keeps the regular size for names made of short words', () => {
    expect(tileNameSize('Afflux pyrotechnique')).toBe('text-[13px]');
  });

  it('shrinks names with a very long word', () => {
    expect(tileNameSize('Clé Dimensionnelle')).toBe('text-xs');
    expect(tileNameSize("Arc d'anéantissement")).toBe('text-[11px]');
  });

  it('lets hyphenated words break at their hyphen', () => {
    expect(tileNameSize('Absorbe-Héritage')).toBe('text-[13px]');
  });
});
