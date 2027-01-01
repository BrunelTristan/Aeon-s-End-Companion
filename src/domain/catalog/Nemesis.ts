import type { ByDifficultyMode } from './DifficultyMode';
import type { CardType } from './SupplyCard';
import type { LocalizedText } from '@domain/shared/Language';

/** The symbols drawn for a token of its own. Any other token has the generic one. */
export const NEMESIS_TOKEN_SYMBOLS = ['fury', 'husk'] as const;
export type NemesisTokenSymbol = (typeof NEMESIS_TOKEN_SYMBOLS)[number];

/** How many tokens a nemesis can have, whatever adds or removes them. */
export interface NemesisTokenLimits {
  /** The fewest it can have; 0 when missing. */
  readonly min?: number | undefined;
  /** The most it can have; no limit when missing. */
  readonly max?: number | undefined;
}

/** What a nemesis collects during the game, counted on its board. */
export interface NemesisToken extends NemesisTokenLimits {
  /** Its own name, such as "Fury". Missing for the generic "nemesis token". */
  readonly name?: LocalizedText | undefined;
  readonly symbol?: NemesisTokenSymbol | undefined;
  /** How many the nemesis has when the game starts: always, or with 1, 2, 3 and 4 players. */
  readonly start: number | readonly [number, number, number, number];
}

/** The types of side cards that a nemesis draws during its turn, from a deck of their own. */
export const SIDE_DECK_TYPES = ['strike'] as const;
export type SideDeckType = (typeof SIDE_DECK_TYPES)[number];

/**
 * How a nemesis uses its side deck. Example: when Rageborne Strikes, it draws a strike card, resolves
 * it and shuffles it back.
 */
export interface SideDeckRule {
  /** The type of the side cards that make up the deck. */
  readonly type: SideDeckType;
  /** With this many tokens or more at the end of its turn, the nemesis draws one more side card. */
  readonly from: number;
  /** Tokens the nemesis loses for each side card. */
  readonly tokensLost: ByDifficultyMode;
}

/** The types of side cards that the players gain, from a pile of their own. */
export const SIDE_PILE_TYPES = ['corruption'] as const;
export type SidePileType = (typeof SIDE_PILE_TYPES)[number];

/** Where a destroyed side card goes: to the bottom of its pile, or to the discard pile of any mage. */
export const SIDE_DESTROY_PLACES = ['pile', 'discarded'] as const;
export type SideDestroyPlace = (typeof SIDE_DESTROY_PLACES)[number];

/**
 * How the players gain the side cards of a nemesis. Example: Crooked Mask gives corruptions, which go
 * in the decks of the mages, then to the bottom of the pile once destroyed, except in Expert mode.
 */
export interface SidePileRule {
  /** The type of the side cards that make up the pile. */
  readonly type: SidePileType;
  /** What Gravehold suffers instead of each card to gain, once the pile is empty. */
  readonly emptyDamage: number;
  readonly destroyedTo: ByDifficultyMode<SideDestroyPlace>;
}

/** The types of piles that a nemesis adds to the market. */
export const EXTRA_PILE_TYPES = ['devoured'] as const;
export type ExtraPileType = (typeof EXTRA_PILE_TYPES)[number];

/**
 * How a nemesis fills one more pile of the market with the cards of the others. Example: Prince of
 * Gluttons devours cards, and the mages can gain the last one.
 */
export interface ExtraPileRule {
  readonly type: ExtraPileType;
  /** The pile starts with one card of each market pile of this type. */
  readonly startsWith: CardType;
  /** Cards of any market pile that the players then put on top of them, before the first turn. */
  readonly moreCards: ByDifficultyMode;
  /** What Gravehold suffers instead of each card to take from a market pile that is empty. */
  readonly emptyDamage: number;
}

/** What the app does for the players when they resolve a line of a side board. */
export type SideBoardEffect =
  | {
      /** Tokens that the nemesis gains, or loses when negative. */
      readonly tokens: number;
      /** What the button says, such as "Place 4 husks". */
      readonly label: LocalizedText;
    }
  | { readonly graveholdDamage: number };

/** A line of a side board, for some numbers of tokens: from the line before it to its own limit. */
export interface SideBoardLine {
  /** The most tokens that the line is for, which is also its last space. */
  readonly upTo: number;
  readonly text: LocalizedText;
  /** The part of the text that the app can do. The players do the rest themselves. */
  readonly effect?: SideBoardEffect | undefined;
  /** The players lose the game. */
  readonly defeat?: boolean | undefined;
}

/**
 * A second board that holds the tokens of a nemesis, and says what to resolve depending on how many
 * there are. Example: the Husk Track, when Carapace Queen Swarms.
 */
export interface SideBoard {
  readonly name: LocalizedText;
  /** When to resolve a line. */
  readonly rule: LocalizedText;
  /** How to name the tokens of a line: "{range} husks". */
  readonly range: LocalizedText;
  /** From the fewest tokens to the most. */
  readonly lines: readonly SideBoardLine[];
}

/**
 * What is printed on the board of a nemesis, in the markup of `SupplyCard.text`; a line that starts
 * with `• ` is an item of a list.
 */
export interface NemesisBoard {
  /** What the nemesis does each time a card says "Unleash". */
  readonly unleash: LocalizedText;
  readonly rules: LocalizedText;
  readonly increasedDifficulty: LocalizedText;
  /** Missing for the few nemeses that need no preparation. */
  readonly setup?: LocalizedText | undefined;
}

/** A nemesis. Difficulty goes from 1 (easiest) to 10, as printed on the nemesis board. */
export interface Nemesis {
  readonly id: string;
  readonly expansionId: string;
  readonly name: LocalizedText;
  readonly difficulty: number;
  /** Starting life. Missing when the nemesis has no life of its own and is beaten another way. */
  readonly health?: number | undefined;
  readonly board: NemesisBoard;
  /** Missing for the many nemeses that collect no token. */
  readonly token?: NemesisToken | undefined;
  /** Missing for a nemesis whose tokens have no board of their own. */
  readonly sideBoard?: SideBoard | undefined;
  /** Missing for a nemesis that draws no side card during its turn. */
  readonly sideDeck?: SideDeckRule | undefined;
  /** Missing for a nemesis that gives no side card to the players. */
  readonly sidePile?: SidePileRule | undefined;
  /** Missing for a nemesis that adds no pile to the market. */
  readonly extraPile?: ExtraPileRule | undefined;
}
