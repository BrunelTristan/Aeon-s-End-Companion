import { describe, expect, it } from 'vitest';
import { card, constantRandom, fullCardPool, sequenceRandom } from '../../test/catalogFixtures';
import { slotAccepts, type MarketPreset } from './MarketPreset';
import { drawMarket, redrawPile, type Market } from './MarketSolver';
import { MARKET_PRESETS, findPreset } from './marketPresets';

const ids = (market: Market) => market.map(({ card }) => card.id);

describe('drawMarket', () => {
  it.each(MARKET_PRESETS.map((preset) => [preset.id, preset] as const))(
    'fills every slot of %s with a different matching card',
    (_, preset) => {
      for (const value of [0, 0.3, 0.7, 0.999]) {
        const result = drawMarket(preset, fullCardPool(), constantRandom(value));
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.value).toHaveLength(9);
        expect(new Set(ids(result.value)).size).toBe(9);
        result.value.forEach((pile, index) => {
          expect(pile.slot).toBe(preset.slots[index]);
          expect(slotAccepts(pile.slot, pile.card)).toBe(true);
        });
      }
    },
  );

  it('is deterministic for a given random source', () => {
    const first = drawMarket(findPreset('setup-1'), fullCardPool(), sequenceRandom(0.1, 0.6, 0.3));
    const second = drawMarket(findPreset('setup-1'), fullCardPool(), sequenceRandom(0.1, 0.6, 0.3));
    expect(first).toEqual(second);
  });

  it('varies with the random source', () => {
    const preset = findPreset('random');
    const low = drawMarket(preset, fullCardPool(), constantRandom(0));
    const high = drawMarket(preset, fullCardPool(), constantRandom(0.999));
    expect(low.ok && high.ok && ids(low.value)).not.toEqual(high.ok && ids(high.value));
  });

  it('reports a slot that no card can fill', () => {
    const cards = fullCardPool().filter(
      (candidate) => !(candidate.type === 'gem' && candidate.cost < 3),
    );
    const result = drawMarket(findPreset('setup-2'), cards, constantRandom(0.5));
    expect(result).toEqual({
      ok: false,
      error: {
        reason: 'no-card-for-slot',
        slot: { type: 'gem', cost: { kind: 'below', value: 3 } },
      },
    });
  });

  it('reports a type without enough different cards', () => {
    const cards = [
      card('jade', 'gem', 2),
      card('amber', 'gem', 3),
      card('prism', 'relic', 3),
      card('staff', 'relic', 4),
      ...['a', 'b', 'c', 'd'].map((id) => card(id, 'spell', 4)),
    ];
    const result = drawMarket(findPreset('random'), cards, constantRandom(0.5));
    expect(result).toEqual({ ok: false, error: { reason: 'not-enough-cards', type: 'gem' } });
  });

  it('finds the only solution when a greedy choice would block a later slot', () => {
    // The first slot accepts both gems, the second only the cheap one.
    const preset: MarketPreset = {
      id: 'tight',
      slots: [
        { type: 'gem', cost: { kind: 'any' } },
        { type: 'gem', cost: { kind: 'exactly', value: 2 } },
      ],
    };
    const cards = [card('jade', 'gem', 2), card('opal', 'gem', 5)];
    for (const value of [0, 0.5, 0.999]) {
      const result = drawMarket(preset, cards, constantRandom(value));
      expect(result.ok && ids(result.value)).toEqual(['opal', 'jade']);
    }
  });
});

describe('redrawPile', () => {
  const preset = findPreset('setup-1');
  const drawn = drawMarket(preset, fullCardPool(), constantRandom(0.4));
  if (!drawn.ok) throw new Error('Test setup failed');
  const market = drawn.value;

  it('replaces one pile with another card that fits its slot and is not in the market', () => {
    for (const value of [0, 0.5, 0.999]) {
      const result = redrawPile(market, 5, fullCardPool(), constantRandom(value));
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const pile = result.value[5];
      expect(pile?.card.id).not.toBe(market[5]?.card.id);
      expect(pile && slotAccepts(pile.slot, pile.card)).toBe(true);
      expect(new Set(ids(result.value)).size).toBe(9);
      expect(result.value.filter((_, index) => index !== 5)).toEqual(
        market.filter((_, index) => index !== 5),
      );
    }
  });

  it('fails when no other card fits the slot', () => {
    const onlyMarketCards = market.map(({ card }) => card);
    const result = redrawPile(market, 0, onlyMarketCards, constantRandom(0.5));
    expect(result).toEqual({
      ok: false,
      error: { reason: 'no-other-card', slot: market[0]?.slot },
    });
  });

  it('rejects an index outside the market', () => {
    expect(() => redrawPile(market, 9, fullCardPool(), constantRandom(0.5))).toThrow(RangeError);
  });
});
