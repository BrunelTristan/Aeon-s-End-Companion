import type { CardType, SupplyCard } from '@domain/catalog/SupplyCard';

/** Cost condition of one market slot. */
export type CostRule =
  | { readonly kind: 'any' }
  | { readonly kind: 'below'; readonly value: number }
  | { readonly kind: 'above'; readonly value: number }
  | { readonly kind: 'exactly'; readonly value: number }
  | { readonly kind: 'oneOf'; readonly values: readonly number[] };

/** One of the nine market piles: a card type and a cost condition. */
export interface MarketSlot {
  readonly type: CardType;
  readonly cost: CostRule;
}

/** A way to build the market, slot by slot. A new preset is new data, not new code. */
export interface MarketPreset {
  readonly id: string;
  readonly slots: readonly MarketSlot[];
}

type CostMatcher<K extends CostRule['kind']> = (
  rule: Extract<CostRule, { kind: K }>,
  cost: number,
) => boolean;

const COST_MATCHERS: { readonly [K in CostRule['kind']]: CostMatcher<K> } = {
  any: () => true,
  below: (rule, cost) => cost < rule.value,
  above: (rule, cost) => cost > rule.value,
  exactly: (rule, cost) => cost === rule.value,
  oneOf: (rule, cost) => rule.values.includes(cost),
};

export function costMatches(rule: CostRule, cost: number): boolean {
  return (COST_MATCHERS[rule.kind] as CostMatcher<CostRule['kind']>)(rule, cost);
}

export function slotAccepts(slot: MarketSlot, card: SupplyCard): boolean {
  return card.type === slot.type && costMatches(slot.cost, card.cost);
}
