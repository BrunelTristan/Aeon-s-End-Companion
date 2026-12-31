import type { LocalizedText } from '@domain/shared/Language';

/** The card types that make up a nemesis deck. */
export const NEMESIS_DECK_CARD_TYPES = ['attack', 'minion', 'power'] as const;

/** Every type printed on nemesis cards; those after the deck types only exist on side cards. */
export const NEMESIS_CARD_TYPES = [
  ...NEMESIS_DECK_CARD_TYPES,
  'compulsion',
  'corruption',
  'curse',
  'entropy',
  'gem',
  'hydra',
  'infection',
  'parasite',
  'relic',
  'rush',
  'spell',
  'strike',
  'trap',
] as const;
export type NemesisCardType = (typeof NEMESIS_CARD_TYPES)[number];

/**
 * Tiers 1 to 3 are shuffled into the nemesis deck. Tier 0 marks a side card: a card of one nemesis
 * that stays out of its deck, such as Rageborne's strikes or the acolytes of Hollow Crown.
 */
export type NemesisCardTier = 0 | 1 | 2 | 3;

export const NEMESIS_DECK_HALVES = ['myth', 'bone'] as const;
export type NemesisDeckHalf = (typeof NEMESIS_DECK_HALVES)[number];

/** What a card does to the nemesis deck or its discard pile, when the app can do it in one tap. */
export const PILE_EFFECTS = ['discard-top', 'return-attack', 'return-minion'] as const;
export type PileEffect = (typeof PILE_EFFECTS)[number];

/** When a card goes to the bottom of the nemesis deck: once resolved, or whenever it is discarded. */
export const DECK_BOTTOM_RULES = ['resolved', 'discarded'] as const;
export type DeckBottomRule = (typeof DECK_BOTTOM_RULES)[number];

/**
 * A card played against the players. `text` uses the markup described in SupplyCard.ts. A line
 * can also start with `{immediately}` on a minion or a power (the effect when it is drawn), and with
 * `{discard}` (the cost to get rid of it) or `{power}` (the effect once its last token is removed) on
 * a power: the app writes these headings in the player's language.
 */
export interface NemesisCard {
  readonly id: string;
  readonly expansionId: string;
  /** The only nemesis that uses this card. Without it, this is a basic card, for any nemesis. */
  readonly nemesisId?: string | undefined;
  readonly type: NemesisCardType;
  readonly tier: NemesisCardTier;
  /** Paradox of Myth and Bone plays two nemesis decks at once: the one this card goes in. */
  readonly half?: NemesisDeckHalf | undefined;
  /** Upgraded basic cards replace basic cards during an expedition, not in a single game. */
  readonly upgraded?: boolean | undefined;
  /** Its text discards the top card of the nemesis deck, or brings back the last attack or minion. */
  readonly pileEffect?: PileEffect | undefined;
  /** Its text puts it at the bottom of the nemesis deck instead of the discard pile. */
  readonly toDeckBottom?: DeckBottomRule | undefined;
  /** How many side cards its text makes the nemesis draw, as with "Rageborne Strikes twice". */
  readonly sideDraws?: number | undefined;
  /** The life its text gives to each token of the nemesis while it is in play. */
  readonly tokenLife?: number | undefined;
  readonly name: LocalizedText;
  /** Empty in English for the few minions printed without any rule. */
  readonly text: LocalizedText;
  /** Starting life of a minion; missing when its text sets it. */
  readonly health?: number | undefined;
  /** Shield tokens a minion starts with. */
  readonly shield?: number | undefined;
  /** Power tokens a power starts with: it resolves when the last one is removed. */
  readonly power?: number | undefined;
  /** Aether cost of the gems, relics and spells that a nemesis gives to the players. */
  readonly cost?: number | undefined;
  /** Only used with this number of players: such cards exist in one version per player count. */
  readonly playerCount?: number | undefined;
}

/** A cost to pay, or a rule such as "When the nemesis is dealt damage, discard this." */
const DISCARD_RULE = /^\{discard\}|, discard this\./m;

/**
 * Whether the players can get rid of a card before it resolves: only a power that says how. The
 * others stay in play until their last token is removed.
 */
export const isDiscardable = ({ type, text }: Pick<NemesisCard, 'type' | 'text'>): boolean =>
  type === 'power' && DISCARD_RULE.test(text.en);
