import type { CardType } from '@domain/catalog/SupplyCard';
import type { CostRule, MarketPreset, MarketSlot } from './MarketPreset';

const any: CostRule = { kind: 'any' };
const below = (value: number): CostRule => ({ kind: 'below', value });
const above = (value: number): CostRule => ({ kind: 'above', value });
const exactly = (value: number): CostRule => ({ kind: 'exactly', value });
const oneOf = (...values: number[]): CostRule => ({ kind: 'oneOf', values });

const slot =
  (type: CardType) =>
  (cost: CostRule = any): MarketSlot => ({ type, cost });
const gem = slot('gem');
const relic = slot('relic');
const spell = slot('spell');

export const RANDOM_PRESET_ID = 'random';

export type BuiltInPresetId =
  typeof RANDOM_PRESET_ID | `setup-${1 | 2 | 3 | 4 | 5 | 6}` | 'versatile' | 'premium';

/** A preset that comes with the app: each one has a name in every language. */
export interface BuiltInPreset extends MarketPreset {
  readonly id: BuiltInPresetId;
  /** The number printed on the official Market Setup card, for the presets that come from one. */
  readonly officialNumber?: number;
}

/**
 * The fully random market (3 gems, 2 relics, 4 spells, as in the rulebook), the official Market
 * Setup cards 1–6 from the 2016 Kickstarter, then two templates of the fan-made
 * aeonsend-generator by Forthtilliath, which also gave their names to the official ones.
 */
export const MARKET_PRESETS: readonly BuiltInPreset[] = [
  {
    id: RANDOM_PRESET_ID,
    slots: [gem(), gem(), gem(), relic(), relic(), spell(), spell(), spell(), spell()],
  },
  {
    id: 'setup-1',
    officialNumber: 1,
    slots: [
      gem(below(4)),
      gem(exactly(4)),
      gem(),
      relic(),
      relic(),
      spell(below(5)),
      spell(below(5)),
      spell(above(5)),
      spell(above(5)),
    ],
  },
  {
    id: 'setup-2',
    officialNumber: 2,
    slots: [
      gem(below(3)),
      gem(above(3)),
      gem(above(3)),
      relic(above(4)),
      relic(),
      spell(below(6)),
      spell(below(6)),
      spell(below(6)),
      spell(above(6)),
    ],
  },
  {
    id: 'setup-3',
    officialNumber: 3,
    slots: [
      gem(below(4)),
      gem(oneOf(4, 5)),
      gem(oneOf(4, 5)),
      relic(),
      spell(exactly(3)),
      spell(exactly(4)),
      spell(above(5)),
      spell(above(5)),
      spell(above(5)),
    ],
  },
  {
    id: 'setup-4',
    officialNumber: 4,
    slots: [
      gem(above(4)),
      gem(),
      gem(),
      relic(below(4)),
      relic(above(4)),
      relic(),
      spell(below(5)),
      spell(above(5)),
      spell(),
    ],
  },
  {
    id: 'setup-5',
    officialNumber: 5,
    slots: [
      gem(exactly(2)),
      gem(exactly(3)),
      gem(exactly(4)),
      gem(exactly(5)),
      relic(),
      spell(exactly(4)),
      spell(exactly(5)),
      spell(exactly(6)),
      spell(above(6)),
    ],
  },
  {
    id: 'setup-6',
    officialNumber: 6,
    slots: [
      gem(exactly(3)),
      gem(exactly(4)),
      relic(below(4)),
      relic(above(4)),
      relic(),
      spell(oneOf(3, 4)),
      spell(oneOf(5, 6)),
      spell(oneOf(5, 6)),
      spell(above(6)),
    ],
  },
  {
    id: 'versatile',
    slots: [
      gem(below(4)),
      gem(exactly(4)),
      gem(),
      relic(above(4)),
      relic(),
      spell(below(5)),
      spell(below(5)),
      spell(above(5)),
      spell(above(5)),
    ],
  },
  {
    id: 'premium',
    slots: [
      gem(above(3)),
      gem(above(3)),
      gem(above(3)),
      relic(above(4)),
      relic(),
      spell(below(6)),
      spell(below(6)),
      spell(below(6)),
      spell(above(6)),
    ],
  },
];

/** Returns the preset with this id, or the random preset when the id is unknown. */
export function findPreset(id: string): BuiltInPreset {
  return MARKET_PRESETS.find((preset) => preset.id === id) ?? (MARKET_PRESETS[0] as BuiltInPreset);
}
