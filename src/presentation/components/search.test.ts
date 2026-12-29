import { describe, expect, it } from 'vitest';
import { matchesSearch } from './search';

describe('matchesSearch', () => {
  it('ignores case, accents and surrounding spaces', () => {
    expect(matchesSearch(' reine ', 'Reine Carapace')).toBe(true);
    expect(matchesSearch('eternelle', 'Guerre Éternelle')).toBe(true);
    expect(matchesSearch('ÉTERNELLE', 'Guerre eternelle')).toBe(true);
  });

  it('finds Polish and Japanese names', () => {
    expect(matchesSearch('ladunek', 'Ładunek')).toBe(true);
    expect(matchesSearch('Ładunek', 'ladunek')).toBe(true);
    expect(matchesSearch('甲殻', '甲殻の女王', 'Carapace Queen')).toBe(true);
    expect(matchesSearch('ダガー', '屈曲ダガー')).toBe(true);
  });

  it('matches any of the texts, and everything for an empty query', () => {
    expect(matchesSearch('carapace', 'Reine Carapace', 'Carapace Queen')).toBe(true);
    expect(matchesSearch('titan', 'Reine Carapace', 'Carapace Queen')).toBe(false);
    expect(matchesSearch('  ', 'anything')).toBe(true);
  });
});
