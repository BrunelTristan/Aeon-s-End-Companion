import { describe, expect, it } from 'vitest';
import { findPreset, MARKET_PRESETS } from '@domain/market/marketPresets';
import { de } from './de';
import { en } from './en';
import { fr } from './fr';
import { ja } from './ja';
import { pl } from './pl';
import {
  costRuleLabel,
  difficultyLabel,
  failureMessage,
  officialSetupLabel,
  presetLabel,
  presetSummary,
} from './labels';

describe('labels', () => {
  it('describes cost rules', () => {
    expect(costRuleLabel({ kind: 'any' }, en)).toBe('Any cost');
    expect(costRuleLabel({ kind: 'below', value: 4 }, en)).toBe('Cost < 4');
    expect(costRuleLabel({ kind: 'above', value: 5 }, en)).toBe('Cost > 5');
    expect(costRuleLabel({ kind: 'exactly', value: 3 }, en)).toBe('Cost 3');
    expect(costRuleLabel({ kind: 'oneOf', values: [4, 5] }, fr)).toBe('Coût 4 ou 5');
  });

  it('names presets', () => {
    expect(presetLabel(findPreset('random'), en)).toBe('Random');
    expect(presetLabel(findPreset('setup-3'), en)).toBe('Master of Magic');
    expect(presetLabel(findPreset('setup-2'), fr)).toBe('Porte-monnaie percé');
    expect(presetLabel(findPreset('premium'), en)).toBe('Premium');
    expect(presetSummary(findPreset('setup-5'), en)).toBe('Gems: 4 · Relics: 1 · Spells: 4');
  });

  it.each(Object.entries({ en, fr, de, pl, ja }))(
    'gives each preset its own name in %s',
    (_, t) => {
      const names = MARKET_PRESETS.map((preset) => presetLabel(preset, t));
      expect(new Set(names).size).toBe(MARKET_PRESETS.length);
    },
  );

  it.each(Object.entries({ en, fr, de, pl, ja }))(
    'gives each ready-made market its own name in %s',
    (_, t) => {
      const names = Object.values(t.presets.readyMade);
      expect(new Set(names).size).toBe(names.length);
      expect(t.presets.ofBox).toMatch(/^\{box\}.*[:：].*\{name\}$/);
    },
  );

  it('gives the number of an official Market Setup, and nothing for the others', () => {
    expect(officialSetupLabel(findPreset('setup-3'), en)).toBe('Market Setup 3');
    expect(officialSetupLabel(findPreset('random'), en)).toBeNull();
    expect(officialSetupLabel(findPreset('versatile'), en)).toBeNull();
  });

  it('names difficulty filters', () => {
    expect(difficultyLabel('hard', en)).toBe('7+');
    expect(difficultyLabel('unknown', fr)).toBe('Toutes');
  });

  it('explains every failure', () => {
    const slot = { type: 'gem', cost: { kind: 'below', value: 3 } } as const;
    expect(
      failureMessage({ reason: 'market', market: { reason: 'no-card-for-slot', slot } }, en),
    ).toBe('No gem in your collection fits “Cost < 3”. Choose another market or add boxes.');
    expect(
      failureMessage(
        { reason: 'market', market: { reason: 'not-enough-cards', type: 'spell' } },
        en,
      ),
    ).toContain('different spells');
    expect(
      failureMessage({ reason: 'market', market: { reason: 'no-other-card', slot } }, en),
    ).toBe(en.failure.noOtherCard);
    expect(failureMessage({ reason: 'not-enough-mages', needed: 4, available: 3 }, en)).toBe(
      'Your collection has 3 mages: not enough for 4 players.',
    );
    for (const reason of [
      'empty-collection',
      'no-nemesis',
      'no-other-nemesis',
      'no-other-mage',
    ] as const) {
      expect(failureMessage({ reason }, fr).length).toBeGreaterThan(0);
    }
  });
});
