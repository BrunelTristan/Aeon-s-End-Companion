import type { Catalog } from '@domain/catalog/Catalog';
import type { Expansion } from '@domain/catalog/Expansion';
import type { Mage } from '@domain/catalog/Mage';
import type { Nemesis, SideBoard, SidePileRule } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { CardType, SupplyCard } from '@domain/catalog/SupplyCard';
import { findReadyMadeMarket } from '@domain/market/readyMadeMarkets';
import type { RandomSource } from '@domain/shared/RandomSource';

/** The side pile of Crooked Mask. */
export const corruptionRule: SidePileRule = {
  type: 'corruption',
  emptyDamage: 2,
  destroyedTo: { normal: 'pile', expert: 'discarded' },
};

/** Small, hand-written catalogue data for tests. */
export const expansion = (
  id: string,
  wave: number,
  kind: Expansion['kind'] = 'expansion',
): Expansion => ({ id, wave, kind, name: { en: id } });

export const card = (
  id: string,
  type: CardType,
  cost: number,
  expansionId = 'aeons-end',
): SupplyCard => ({
  id,
  expansionId,
  type,
  cost,
  name: { en: id },
  text: { en: `${id} text` },
});

export const mage = (id: string, expansionId = 'aeons-end'): Mage => ({
  id,
  expansionId,
  name: { en: id },
  title: { en: 'Breach Mage' },
  abilityName: { en: `${id} ability` },
  ability: { en: 'Do something.' },
  charges: 4,
  breaches: ['open', 'right', 'right', 'right'],
  startingHand: ['Crystal', 'Crystal', 'Crystal', 'Crystal', 'Spark'],
  startingDeck: ['Crystal', 'Crystal', 'Crystal', 'Spark', 'Spark'],
});

const nemesisBoard = (id: string): Nemesis['board'] => ({
  unleash: { en: `${id} unleash effect.` },
  rules: { en: `${id} rules.` },
  increasedDifficulty: { en: `${id} harder rules.` },
  setup: { en: `${id} preparation.` },
});

export const nemesis = (id: string, difficulty: number, expansionId = 'aeons-end'): Nemesis => ({
  id,
  expansionId,
  name: { en: id },
  difficulty,
  health: 70,
  board: nemesisBoard(id),
});

/** The side board of Carapace Queen, with short texts. */
export const huskTrack: SideBoard = {
  name: { en: 'Husk Track' },
  rule: { en: 'Resolve the highlighted line.' },
  range: { en: '{range} husks' },
  lines: [
    {
      upTo: 3,
      text: { en: 'Place four husks.' },
      effect: { tokens: 4, label: { en: 'Place 4 husks' } },
    },
    {
      upTo: 6,
      text: { en: 'Discard a spell. Place two husks.' },
      effect: { tokens: 2, label: { en: 'Place 2 husks' } },
    },
    { upTo: 10, text: { en: 'Gravehold suffers.' }, effect: { graveholdDamage: 5 } },
    {
      upTo: 12,
      text: { en: 'Discard a husk.' },
      effect: { tokens: -1, label: { en: 'Discard 1 husk' } },
    },
    { upTo: 15, text: { en: 'The players lose.' }, defeat: true },
  ],
};

/** A nemesis without a life total. */
export const lifelessNemesis = (id: string, difficulty: number): Nemesis => ({
  id,
  expansionId: 'aeons-end',
  name: { en: id },
  difficulty,
  board: nemesisBoard(id),
});

/** A basic attack of tier 1 unless told otherwise. */
export const nemesisCard = (id: string, overrides: Partial<NemesisCard> = {}): NemesisCard => ({
  id,
  expansionId: 'aeons-end',
  type: 'attack',
  tier: 1,
  name: { en: id },
  text: { en: 'Unleash.' },
  ...overrides,
});

/** Enough basic cards of each tier for a nemesis deck with any number of players. */
export const basicNemesisCards = (): NemesisCard[] =>
  ([1, 2, 3] as const).flatMap((tier) =>
    Array.from({ length: 8 }, (_, n) =>
      nemesisCard(`basic-${String(tier)}-${String(n)}`, { tier }),
    ),
  );

export const EXPANSIONS: readonly Expansion[] = [
  expansion('aeons-end', 1, 'standalone'),
  expansion('the-depths', 1),
  expansion('the-nameless', 1),
  expansion('war-eternal', 2, 'standalone'),
  expansion('the-void', 2),
];

/** Enough cards of each cost for every official market preset, all in the core box. */
export function fullCardPool(): SupplyCard[] {
  const cards: SupplyCard[] = [];
  for (const type of ['gem', 'relic', 'spell'] as const) {
    for (let cost = 2; cost <= 8; cost++) {
      for (let copy = 1; copy <= 3; copy++) cards.push(card(`${type}-${cost}-${copy}`, type, cost));
    }
  }
  return cards;
}

/** The nine cards of a ready-made market, in its box. */
export const readyMadeCards = (marketId: string): SupplyCard[] => {
  const market = findReadyMadeMarket(marketId);
  if (!market) throw new Error(`No ready-made market ${marketId}`);
  return market.cardIds.map((id, index) =>
    card(id, index < 3 ? 'gem' : index < 5 ? 'relic' : 'spell', 3, market.expansionId),
  );
};

export const testCatalog = (overrides: Partial<Catalog> = {}): Catalog => ({
  expansions: EXPANSIONS,
  cards: fullCardPool(),
  mages: ['adelheim', 'brama', 'jian', 'kadir', 'mist'].map((id) => mage(id)),
  starterCards: [
    { id: 'Crystal', type: 'gem', cost: 0, name: { en: 'Crystal' }, text: { en: 'Gain 1 Æ.' } },
    {
      id: 'Spark',
      type: 'spell',
      cost: 0,
      name: { en: 'Spark' },
      text: { en: '**Cast:** Deal 1 damage.' },
    },
  ],
  mageCards: [],
  nemeses: [nemesis('rageborne', 3), nemesis('crooked-mask', 5), nemesis('blight-lord', 7)],
  nemesisCards: [nemesisCard('skewer'), nemesisCard('cleave', { nemesisId: 'rageborne' })],
  ...overrides,
});

/** Always returns the same number. 0 takes the first candidate after a shuffle; 0.999 keeps the order. */
export const constantRandom = (value: number): RandomSource => ({ next: () => value });

/** Plays back the given numbers in a loop. */
export const sequenceRandom = (...values: number[]): RandomSource => {
  let index = 0;
  return {
    next: () => {
      const value = values[index % values.length] ?? 0;
      index++;
      return value;
    },
  };
};
