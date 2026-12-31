import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { Market } from './MarketSolver';

export type ReadyMadeMarketName = 'tutorial' | 'deck-destruction' | 'free-charges' | 'reuse-spells';

/** The four mages of a tutorial, in player order. */
type FourMages = readonly [string, string, string, string];

/** Nine given cards of one box, chosen by the publisher: nothing is drawn. */
export interface ReadyMadeMarket {
  readonly id: string;
  readonly expansionId: string;
  readonly name: ReadyMadeMarketName;
  /** Gems, then relics, then spells, each by cost. */
  readonly cardIds: readonly string[];
  /** Whom the box suggests for this market, if anyone. */
  readonly nemesisId?: string;
  readonly mageIds?: FourMages;
}

type Suggestion = Pick<ReadyMadeMarket, 'nemesisId' | 'mageIds'>;

const market = (
  expansionId: string,
  name: ReadyMadeMarketName,
  cardIds: readonly string[],
  suggestion: Suggestion = {},
): ReadyMadeMarket => ({ id: `${expansionId}:${name}`, expansionId, name, cardIds, ...suggestion });

/**
 * The markets of the rulebooks and the first game sheets of the standalone boxes; a first game is
 * called a tutorial. Those of Legacy of Gravehold wait for cards that the catalogue does not have.
 */
export const READY_MADE_MARKETS: readonly ReadyMadeMarket[] = [
  market(
    'aeons-end',
    'tutorial',
    [
      'Jade',
      'VriswoodAmber',
      'DiamondCluster',
      'FocusingOrb',
      'MagesTalisman',
      'SpectralEcho',
      'EssenceTheft',
      'PlanarInsight',
      'WildfireWhip',
    ],
    { nemesisId: 'Rageborne', mageIds: ['Adelheim', 'Brama', 'Jian', 'Mist'] },
  ),
  market('aeons-end', 'deck-destruction', [
    'Jade',
    'SearingRuby',
    'BurningOpal',
    'FlexingDagger',
    'BottledVortex',
    'AmplifyVision',
    'EssenceTheft',
    'PlanarInsight',
    'ConsumingVoid',
  ]),
  market('aeons-end', 'free-charges', [
    'Jade',
    'VriswoodAmber',
    'DiamondCluster',
    'UnstablePrism',
    'MagesTalisman',
    'SpectralEcho',
    'Ignite',
    'FeralLightning',
    'WildfireWhip',
  ]),
  market(
    'war-eternal',
    'tutorial',
    [
      'FrozenMagmite',
      'ScoriaSlag',
      'BloodstoneJewel',
      'MagesTotem',
      'PrimordialFetish',
      'JaggedLightning',
      'Aurora',
      'NovaForge',
      'Crystallize',
    ],
    { nemesisId: 'UmbraTitan', mageIds: ['Gex', 'Mazahaedron', 'MistWE', 'Quilius'] },
  ),
  market('war-eternal', 'deck-destruction', [
    'FrozenMagmite',
    'ScoriaSlag',
    'ErraticIngot',
    'MagesTotem',
    'PrimordialFetish',
    'JaggedLightning',
    'FieryTorrent',
    'ConjureTheLost',
    'ReduceToAsh',
  ]),
  market('war-eternal', 'reuse-spells', [
    'VolcanicGlass',
    'BreachOre',
    'BloodstoneJewel',
    'CairnCompass',
    'VortexGauntlet',
    'ThoughtformFamiliar',
    'Kindle',
    'NovaForge',
    'Crystallize',
  ]),
  // The first market of the campaign, whose mages are made by the players.
  market('legacy', 'tutorial', [
    'AncientCyanolith',
    'BranchingRadite',
    'GildedMarble',
    'NeuralWreath',
    'EtherealHand',
    'FireChakram',
    'WarpingHaze',
    'IncineratingFist',
    'GravityNode',
  ]),
  market(
    'the-new-age',
    'tutorial',
    [
      'Exogranite',
      'RecurringJasper',
      'EnergizedRubidium',
      'GalvanizedBauble',
      'AetherConduit',
      'Tethered Darts',
      'ForceAmplifier',
      'ImbuedSmash',
      'PatternStrike',
    ],
    { nemesisId: 'Maggoth', mageIds: ['Gygar', 'Sahala', 'Claudia', 'Taqren'] },
  ),
  market(
    'outcasts',
    'tutorial',
    [
      'MoltenPeridot',
      'PetrifiedPhoenixium',
      'DuplicatingSazite',
      'DestinyForger',
      'TransmutersLens',
      'FortifiedFrost',
      'TwistedFang',
      'LightningArrow',
      'TornadoOfInsight',
    ],
    { nemesisId: 'Experiment153', mageIds: ['Ilya', 'Kel', 'TaqrenO', 'ZhanaO'] },
  ),
  market(
    'the-descent',
    'tutorial',
    [
      'Flamium',
      'Washium',
      'AcidicFlomite',
      'CoruscatingMirror',
      'DefensiveDome',
      'SilentSting',
      'LegacySlayer',
      'TimeRift',
      'RestorationSiphon',
    ],
    { nemesisId: 'TheInfecter', mageIds: ['BramaATD', 'Janti', 'Leisan', 'ThraxirATD'] },
  ),
  market(
    'beyond-the-breach',
    'tutorial',
    [
      'PhosphorNugget',
      'AtomizedAsh',
      'IrradiaxLump',
      'RiftRing',
      'Chronoid',
      'DeadlyAccord',
      'MegafluxSlice',
      'StonefuryEruption',
      'DescentOfDestruction',
    ],
    { nemesisId: 'TheTerrorInBrass', mageIds: ['IndiraBTB', 'NookBTB', 'Stake', 'Wolf'] },
  ),
];

export const findReadyMadeMarket = (id: string): ReadyMadeMarket | undefined =>
  READY_MADE_MARKETS.find((candidate) => candidate.id === id);

/**
 * The piles of a ready-made market, or null when the players do not own all of its cards. A pile
 * drawn again gets any card of its type.
 */
export function readyMadePiles(
  { cardIds }: ReadyMadeMarket,
  owned: readonly SupplyCard[],
): Market | null {
  const byId = new Map(owned.map((card) => [card.id, card]));
  const cards = cardIds.map((id) => byId.get(id)).filter((card) => card !== undefined);
  if (cards.length < cardIds.length) return null;
  return cards.map((card) => ({ slot: { type: card.type, cost: { kind: 'any' } }, card }));
}
