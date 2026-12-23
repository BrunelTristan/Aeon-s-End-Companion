import { describe, expect, it } from 'vitest';
import { card } from '../../test/catalogFixtures';
import { costMatches, slotAccepts } from './MarketPreset';

describe('costMatches', () => {
  it.each([
    [{ kind: 'any' } as const, 0, true],
    [{ kind: 'any' } as const, 9, true],
    [{ kind: 'below', value: 4 } as const, 3, true],
    [{ kind: 'below', value: 4 } as const, 4, false],
    [{ kind: 'above', value: 5 } as const, 6, true],
    [{ kind: 'above', value: 5 } as const, 5, false],
    [{ kind: 'exactly', value: 4 } as const, 4, true],
    [{ kind: 'exactly', value: 4 } as const, 5, false],
    [{ kind: 'oneOf', values: [4, 5] } as const, 5, true],
    [{ kind: 'oneOf', values: [4, 5] } as const, 6, false],
  ])('%o with cost %i is %s', (rule, cost, expected) => {
    expect(costMatches(rule, cost)).toBe(expected);
  });
});

describe('slotAccepts', () => {
  it('needs both the type and the cost to match', () => {
    const slot = { type: 'gem', cost: { kind: 'below', value: 4 } } as const;
    expect(slotAccepts(slot, card('jade', 'gem', 2))).toBe(true);
    expect(slotAccepts(slot, card('opal', 'gem', 5))).toBe(false);
    expect(slotAccepts(slot, card('spark', 'spell', 2))).toBe(false);
  });
});
