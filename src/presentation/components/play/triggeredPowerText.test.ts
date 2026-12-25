import { describe, expect, it } from 'vitest';
import { triggeredPowerText } from './triggeredPowerText';

describe('triggeredPowerText', () => {
  it('keeps the effect only', () => {
    expect(
      triggeredPowerText(
        '{discard} Discard three cards in hand.\n{power} Unleash. Any player suffers 4 damage.',
      ),
    ).toBe('Unleash. Any player suffers 4 damage.');
  });

  it('keeps the rules that still apply, before and after the effect', () => {
    expect(
      triggeredPowerText(
        'Reduce by 1 all damage dealt to villagers.\n{immediately} Place a villager into play.\n{power} Unleash twice.\nSet this card aside.',
      ),
    ).toBe('Reduce by 1 all damage dealt to villagers.\nUnleash twice.\nSet this card aside.');
  });
});
