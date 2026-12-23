import type { CardType } from '@domain/catalog/SupplyCard';
import type { CostRule, MarketPreset } from '@domain/market/MarketPreset';
import type { SetupFailure } from '@domain/setup/GameSetup';
import { findDifficultyFilter } from '@domain/setup/difficulty';
import type { Messages } from './en';
import { format } from './format';

/** Turns domain values into interface text. */
export function costRuleLabel(rule: CostRule, t: Messages): string {
  switch (rule.kind) {
    case 'any':
      return t.cost.any;
    case 'oneOf':
      return format(t.cost.oneOf, { values: rule.values.join(t.cost.or) });
    default:
      return format(t.cost[rule.kind], { value: rule.value });
  }
}

export function presetLabel(preset: MarketPreset, t: Messages): string {
  const number = /^setup-(\d+)$/.exec(preset.id)?.[1];
  return number ? format(t.presets.setup, { n: number }) : t.presets.random;
}

export function presetSummary(preset: MarketPreset, t: Messages): string {
  const count = (type: CardType) => preset.slots.filter((slot) => slot.type === type).length;
  return format(t.presets.summary, {
    gems: count('gem'),
    relics: count('relic'),
    spells: count('spell'),
  });
}

export function difficultyLabel(difficultyId: string, t: Messages): string {
  return t.difficulty[findDifficultyFilter(difficultyId).id];
}

export function failureMessage(failure: SetupFailure, t: Messages): string {
  switch (failure.reason) {
    case 'empty-collection':
      return t.failure.emptyCollection;
    case 'no-nemesis':
      return t.failure.noNemesis;
    case 'no-other-nemesis':
      return t.failure.noOtherNemesis;
    case 'not-enough-mages':
      return format(t.failure.notEnoughMages, failure);
    case 'no-other-mage':
      return t.failure.noOtherMage;
    case 'market': {
      const market = failure.market;
      if (market.reason === 'no-other-card') return t.failure.noOtherCard;
      if (market.reason === 'not-enough-cards') {
        return format(t.failure.notEnoughCards, {
          type: t.cardTypeNoun[market.type],
          types: t.cardTypeNounPlural[market.type],
        });
      }
      return format(t.failure.noCardForSlot, {
        type: t.cardTypeNoun[market.slot.type],
        rule: costRuleLabel(market.slot.cost, t),
      });
    }
  }
}
