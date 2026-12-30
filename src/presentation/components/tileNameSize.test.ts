import { describe, expect, it } from 'vitest';
import { besideCostNameSize, handNameSize, tileNameSize } from './tileNameSize';

describe('tileNameSize', () => {
  it('keeps the regular size for names made of short words', () => {
    expect(tileNameSize('Afflux pyrotechnique')).toBe('text-[13px]');
  });

  it('shrinks names with a very long word', () => {
    expect(tileNameSize('Clé Dimensionnelle')).toBe('text-xs');
    expect(tileNameSize("Arc d'anéantissement")).toBe('text-[11px]');
  });

  it('keeps the regular size for a long Japanese name, which breaks anywhere', () => {
    expect(tileNameSize('コンクラーベのスクロール・オブ・エンド')).toBe('text-[13px]');
    expect(besideCostNameSize('コンクラーベのスクロール')).toBe('text-[13px]');
  });

  it('lets hyphenated words break at their hyphen', () => {
    expect(tileNameSize('Absorbe-Héritage')).toBe('text-[13px]');
  });
});

describe('besideCostNameSize', () => {
  it.each([
    ['Haunted Berylite', 'text-[13px]'],
    ['Convection Field', 'text-xs'],
    ['Accelerating Field', 'text-[11px]'],
  ])('fits the longest word of %s beside the cost', (name, size) => {
    expect(besideCostNameSize(name).split(' ')[0]).toBe(size);
  });
});

describe('handNameSize', () => {
  it('only shrinks a name with a very long word', () => {
    expect(handNameSize('Transmogrifier')).toContain('text-[10px]');
    expect(handNameSize('Garnet Shard')).toBe('');
    expect(handNameSize('Amethyst-Scherbe')).toBe('');
  });
});
