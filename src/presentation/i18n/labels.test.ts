import { describe, expect, it } from 'vitest';
import { findPreset } from '@domain/market/marketPresets';
import { en } from './en';
import { fr } from './fr';
import {
  costRuleLabel,
  difficultyLabel,
  failureMessage,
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
    expect(presetLabel(findPreset('setup-3'), en)).toBe('Market Setup 3');
    expect(presetSummary(findPreset('setup-5'), en)).toBe('Gems: 4 · Relics: 1 · Spells: 4');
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
