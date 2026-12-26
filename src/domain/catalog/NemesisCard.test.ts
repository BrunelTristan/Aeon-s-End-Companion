import { describe, expect, it } from 'vitest';
import { isDiscardable, type NemesisCardType } from './NemesisCard';

const discardable = (en: string, type: NemesisCardType = 'power') =>
  isDiscardable({ type, text: { en } });

describe('isDiscardable', () => {
  it('accepts a power with a cost to discard it', () => {
    expect(discardable('{discard} Spend 5 Æ.\n{power} Unleash twice.')).toBe(true);
    expect(discardable('{immediately} Unleash.\n{discard} Spend 5 Æ.\n{power} Unleash.')).toBe(
      true,
    );
  });

  it('accepts a power that an event discards', () => {
    expect(
      discardable('When Magus of Cloaks is dealt damage, discard this.\n{power} Unleash.'),
    ).toBe(true);
  });

  it.each([
    '{power} Unleash twice.',
    '{power} Any player discards two cards in hand.',
    '{power} Unleash.\nDo not discard this from play. Instead, add 5 power tokens to this card.',
    'This card cannot be placed in the discard pile.\n{power} Players lose.',
  ])('refuses a power that does not say how to discard it: %s', (text) => {
    expect(discardable(text)).toBe(false);
  });

  it('refuses the other cards', () => {
    expect(discardable('Any player suffers 2 damage.', 'attack')).toBe(false);
    expect(discardable('', 'minion')).toBe(false);
  });
});
