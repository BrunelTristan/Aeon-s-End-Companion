import type {
  Battle,
  CardDestruction,
  CardGain,
  LifeTarget,
  MageState,
  PileCount,
} from '@domain/battle/Battle';
import type { BattleAction } from '@domain/battle/BattleAction';
import type { BreachAction } from '@domain/battle/Breach';
import { awaitsFirstCards, type ExtraPile, type PileEnd } from '@domain/battle/ExtraPile';
import type { GainPlace, MageCardMove, PreppedSpell } from '@domain/battle/MageCards';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { Mage } from '@domain/catalog/Mage';
import type { GameSetup } from '@domain/setup/GameSetup';
import { currentTurn, playingSeat } from '@domain/turn-order/TurnOrder';
import { format } from '@presentation/i18n/format';
import type { Messages } from '@presentation/i18n/en';
import type { SidePileActions } from './SidePileButton';

/** What the players can do with a nemesis card in play, given its place in play. */
export interface CardActions {
  onChangeCard: (index: number, counter: CardCounter, change: number) => void;
  onDiscardCard: (index: number) => void;
}

/** What the players can do with the nemesis deck and its discard pile. */
export interface PileActions {
  onDiscardTop: () => void;
  /** Puts a card back into play, given its place in the discard pile. */
  onReturnCard: (index: number) => void;
}

/** What the players' cards do to the nemesis deck. Place 0 is the next card. */
export interface DeckActions {
  onShowCard: (index: number) => void;
  onMoveCard: (from: number, to: number) => void;
  /** Puts a card in play on top of the deck, given its place in play. */
  onPutOnDeck: (index: number) => void;
}

/** What the players can do with the power of a mage, given their seat. */
export interface PowerActions {
  onChangeCharges: (seat: number, change: number) => void;
  onActivatePower: (seat: number) => void;
}

/** What the players can do with a breach of a mage, given their seat. Breach I has the index 0. */
export interface BreachActions {
  onChangeBreach: (seat: number, index: number, action: BreachAction) => void;
}

/** What the players can do with the spells of a mage, given their seat. Breach I has the index 0. */
export interface SpellActions {
  /** Preps a spell to one breach or over two, given its place in the hand. */
  onPrepSpell: (seat: number, index: number, breaches: PreppedSpell['breaches']) => void;
  /** Casts a spell, given its place among the prepped ones. */
  onCastSpell: (seat: number, index: number) => void;
  /** Shows the top card of every deck, as some cards say. */
  onRevealDecks: () => void;
}

/** What the players can do with the cards of a mage, given their seat. */
export interface MageCardActions {
  /** Moves a card, given its place where it comes from. */
  onMoveMageCard: (seat: number, move: MageCardMove, index: number) => void;
  onDestroyMageCard: (destruction: CardDestruction) => void;
  /** The players look at this many cards of the deck, from the next one. */
  onLookAtDeck: (seat: number, count: number) => void;
  onDrawMageCard: (seat: number) => void;
  /** Draws up to a full hand. */
  onRefillHand: (seat: number) => void;
  /** Shuffles the discard pile into the deck. */
  onShuffleDeck: (seat: number) => void;
}

/** What the players can do with a market pile, given its place in the market. */
export interface MarketActions {
  onChangeMarketPile: (index: number, change: number) => void;
}

/** What the players can do with the market while a mage gains cards. */
export interface GainActions {
  /** Gives the mage a card, given the place of its pile in the market; null for the extra pile. */
  onGain: (index: number | null) => void;
  /** Sends the card just gained to another place. */
  onMoveGained: (place: GainPlace) => void;
}

/** What the players do while cards of the market go to the extra pile. */
export type FillAction = Extract<
  BattleAction,
  { kind: 'putOnExtraPile' | 'sufferEmptyMarketPile' }
>;

/** What the players can do with the pile that the nemesis adds to the market. */
export interface ExtraPileActions {
  /** Moves a card to the extra pile, given the place of its pile in the market. */
  onPutOnExtraPile: (index: number) => void;
  /** Sends the card just put on the extra pile to one of its ends. */
  onMoveExtraPileCard: (end: PileEnd) => void;
  /** Gravehold suffers damage instead of a card, given the place of the empty pile in the market. */
  onSufferEmptyPile: (index: number) => void;
  /** Shows all the cards of the extra pile. */
  onOpenExtraPile: () => void;
}

/** What both versions of the table (phone and wide screen) need. */
export interface TableProps
  extends
    CardActions,
    PileActions,
    PowerActions,
    BreachActions,
    SpellActions,
    MarketActions,
    GainActions,
    ExtraPileActions,
    SidePileActions {
  setup: GameSetup;
  battle: Battle;
  /** Shows a nemesis card in full, given its id. Only needed where it is not already. */
  onOpenCard: (cardId: string) => void;
  /** Shows the nemesis deck and its discard pile. */
  onOpenPile: () => void;
  /** Shows the board of the nemesis: its Unleash effect and its rules. */
  onOpenNemesis: () => void;
  /** Shows the text of a mage's power, given their seat. */
  onOpenPower: (seat: number) => void;
  /** Shows the cards of a mage, given their seat, with one of the hand in full. */
  onOpenMageCards: (seat: number, cardId?: string) => void;
  /** The mage at this seat gains cards of the market, or no longer does. */
  onToggleGaining: (seat: number) => void;
  /** The mage who gains cards, with the last card they gained since then. */
  gaining: { readonly seat: number; readonly gained: CardGain | null } | null;
  /** Cards of the market go to the extra pile, or no longer do. */
  onOpenFilling: () => void;
  onCloseFilling: () => void;
  /** Cards of the market go to the extra pile, with what the players did last since then. */
  filling: { readonly session: unknown; readonly lastFill: FillAction | null } | null;
  /** Shows the market piles. Only needed where they are not already. */
  onOpenMarket: () => void;
  /** Place of the market pile whose card is shown in full beside it, on a wide screen. */
  openMarketCard: number | null;
  onOpenMarketCard: (index: number | null) => void;
  /** Shows the turn order cards, and what card effects can do to them. */
  onOpenTurnOrder: () => void;
  onDrawTurn: () => void;
  /** Gives the turn of a wild card to the player at this seat. */
  onChoosePlayer: (seat: number) => void;
  /** The current card of the nemesis turn is resolved. */
  onNextCard: () => void;
  onChangeLife: (target: LifeTarget, change: number) => void;
  onChangeNemesisTokens: (change: number) => void;
  /** Shows the board that holds the tokens of the nemesis. */
  onOpenSideBoard: () => void;
  /** Removes the tokens that the current side card costs the nemesis. */
  onLoseSideCardTokens: () => void;
  /** What the last action was; null when no action is left to undo. */
  lastAction: string | null;
  /** Undoes the last action, whatever it was. */
  onUndo: () => void;
}

export interface SeatedMage {
  seat: number;
  mage: Mage;
  state: MageState;
}

/** The mages with what changed since the game started, in seat order. */
export const seatedMages = (setup: GameSetup, battle: Battle): SeatedMage[] =>
  setup.mages.flatMap((mage, seat) => {
    const state = battle.mages[seat];
    return state ? [{ seat, mage, state }] : [];
  });

/** A market pile with the cards left in it. */
export interface CountedPile extends PileCount {
  card: SupplyCard;
}

/** The market piles with the cards left, in market order. */
export const countedPiles = (setup: GameSetup, battle: Battle): CountedPile[] =>
  setup.market.flatMap(({ card }, index) => {
    const pile = battle.market[index];
    return pile ? [{ card, ...pile }] : [];
  });

/** Which cards the players have to put on the extra pile before the first turn. */
export function firstCardsMessage(
  { rule, cards, missing, moreCards = 0 }: ExtraPile,
  t: Messages,
): string {
  const words = t.extraPile[rule.type];
  if (missing.length > 0) return words.setUp;
  return format(cards.length === 0 ? words.setUpAll : words.setUpMore, { n: moreCards });
}

/** Says whose turn it is, or what the players have to do first. */
export function turnMessage({ turnOrder, extraPile }: Battle, t: Messages): string {
  if (extraPile && awaitsFirstCards(extraPile)) return firstCardsMessage(extraPile, t);
  const seat = playingSeat(turnOrder);
  if (seat !== null) return format(t.play.playerTurn, { n: seat + 1 });
  const turn = currentTurn(turnOrder);
  if (!turn) return t.play.firstTurn;
  return turn.kind === 'nemesis' ? t.play.nemesisTurn : t.play.wildTurn;
}
