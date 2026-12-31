import { describe, expect, it } from 'vitest';
import { findPreset, MARKET_PRESETS, RANDOM_PRESET_ID } from './marketPresets';

describe('MARKET_PRESETS', () => {
  it('has the random market, the official Market Setups 1 to 6 and two more templates', () => {
    expect(MARKET_PRESETS.map(({ id }) => id)).toEqual([
      'random',
      'setup-1',
      'setup-2',
      'setup-3',
      'setup-4',
      'setup-5',
      'setup-6',
      'versatile',
      'premium',
    ]);
  });

  it('keeps the number of the official Market Setup cards only', () => {
    expect(MARKET_PRESETS.map(({ officialNumber }) => officialNumber)).toEqual([
      undefined,
      1,
      2,
      3,
      4,
      5,
      6,
      undefined,
      undefined,
    ]);
  });

  it('never offers the same market twice', () => {
    const markets = MARKET_PRESETS.map(({ slots }) => JSON.stringify(slots));
    expect(new Set(markets).size).toBe(MARKET_PRESETS.length);
  });

  it('always has nine piles', () => {
    for (const preset of MARKET_PRESETS) expect(preset.slots).toHaveLength(9);
  });

  it('has 3 gems, 2 relics and 4 spells of any cost in the random market', () => {
    const random = findPreset(RANDOM_PRESET_ID);
    const count = (type: string) => random.slots.filter((slot) => slot.type === type).length;
    expect([count('gem'), count('relic'), count('spell')]).toEqual([3, 2, 4]);
    expect(random.slots.every((slot) => slot.cost.kind === 'any')).toBe(true);
  });

  it('falls back to the random market for an unknown id', () => {
    expect(findPreset('setup-6').id).toBe('setup-6');
    expect(findPreset('no-such-preset').id).toBe(RANDOM_PRESET_ID);
  });
});
