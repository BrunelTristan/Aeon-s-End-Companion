import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { GameSetup } from '@domain/setup/GameSetup';
import { PLAYER_COUNTS } from '@domain/setup/SetupChoices';
import type { RandomSource } from '@domain/shared/RandomSource';
import {
  createTurnOrder,
  currentTurn,
  drawTurn,
  type TurnOrder,
} from '@domain/turn-order/TurnOrder';
import {
  changeBreach,
  endBreachTurn,
  STARTING_BREACHES,
  type Breach,
  type BreachAction,
} from './Breach';
import { moveDeckCard, putOnDeck, showDeckCard } from './NemesisDeckMoves';
import {
  changeCounter,
  createNemesisPlay,
  discardFromPlay,
  discardTopCard,
  endNemesisTurn,
  nemesisStep,
  resolveNextCard,
  returnToPlay,
  startNemesisTurn,
  type CardCounter,
  type NemesisPlay,
} from './NemesisPlay';

export const GRAVEHOLD_LIFE = 30;
export const MAGE_LIFE = 10;

export interface MageState {
  readonly life: number;
  readonly charges: number;
  /** Charges the mage's power needs, which are also the most they can have. */
  readonly maxCharges: number;
  /** Breaches I to IV. */
  readonly breaches: readonly Breach[];
}

/**
 * What changes while playing. It holds no catalogue content: names and texts come from the
 * GameSetup it was started from, whose `mages` have the same order.
 */
export interface Battle {
  readonly graveholdLife: number;
  /** Null for a nemesis without a life total, which is beaten another way. */
  readonly nemesisLife: number | null;
  /** Fury, husks, … or generic tokens. Null for a nemesis that collects none. */
  readonly nemesisTokens: number | null;
  /** Null when the players use their own nemesis deck. */
  readonly nemesisCards: NemesisPlay | null;
  readonly mages: readonly MageState[];
  readonly turnOrder: TurnOrder;
}

export type LifeTarget =
  | { readonly kind: 'gravehold' }
  | { readonly kind: 'nemesis' }
  | { readonly kind: 'mage'; readonly seat: number };

const startingTokens = ({ nemesis: { token }, choices }: GameSetup): number | null => {
  if (!token) return null;
  return typeof token.start === 'number'
    ? token.start
    : (token.start[PLAYER_COUNTS.indexOf(choices.playerCount)] ?? 0);
};

/**
 * The first moment of a game: full life, no charge, and a shuffled turn order deck.
 *
 * @param nemesisDeck next card first; null when the players use their own
 */
export const startBattle = (
  setup: GameSetup,
  random: RandomSource,
  nemesisDeck: readonly NemesisCard[] | null = null,
): Battle => ({
  graveholdLife: GRAVEHOLD_LIFE,
  nemesisLife: setup.nemesis.health ?? null,
  nemesisTokens: startingTokens(setup),
  nemesisCards: nemesisDeck && createNemesisPlay(nemesisDeck),
  mages: setup.mages.map((mage) => ({
    life: MAGE_LIFE,
    charges: 0,
    maxCharges: mage.charges,
    breaches: STARTING_BREACHES,
  })),
  turnOrder: createTurnOrder(setup.choices.playerCount, random),
});

/** Draws the next turn. Changes nothing while the nemesis turn has a card left to resolve. */
export function drawBattleTurn(battle: Battle, random: RandomSource): Battle {
  const { nemesisCards } = battle;
  if (nemesisCards && nemesisStep(nemesisCards)) return battle;
  const turnOrder = drawTurn(battle.turnOrder, random);
  const begin = currentTurn(turnOrder)?.kind === 'nemesis' ? startNemesisTurn : endNemesisTurn;
  return {
    ...battle,
    turnOrder,
    nemesisCards: nemesisCards && begin(nemesisCards),
    mages: battle.mages.map((mage) => ({ ...mage, breaches: mage.breaches.map(endBreachTurn) })),
  };
}

const withCards = (battle: Battle, change: (play: NemesisPlay) => NemesisPlay): Battle =>
  battle.nemesisCards ? { ...battle, nemesisCards: change(battle.nemesisCards) } : battle;

/** Goes to the next card of the nemesis turn. */
export const resolveBattleCard = (battle: Battle): Battle => withCards(battle, resolveNextCard);

export const changeBattleCard = (
  battle: Battle,
  index: number,
  counter: CardCounter,
  change: number,
): Battle => withCards(battle, (play) => changeCounter(play, index, counter, change));

export const discardBattleCard = (battle: Battle, index: number): Battle =>
  withCards(battle, (play) => discardFromPlay(play, index));

export const discardTopBattleCard = (battle: Battle): Battle => withCards(battle, discardTopCard);

export const returnBattleCard = (battle: Battle, index: number): Battle =>
  withCards(battle, (play) => returnToPlay(play, index));

/** Reveals a card of the nemesis deck, 0 being the next one. */
export const showBattleCard = (battle: Battle, index: number): Battle =>
  withCards(battle, (play) => showDeckCard(play, index));

/** Moves a card of the nemesis deck to another place. */
export const moveBattleCard = (battle: Battle, from: number, to: number): Battle =>
  withCards(battle, (play) => moveDeckCard(play, from, to));

/** Puts a nemesis card in play on top of its deck. */
export const putBattleCardOnDeck = (battle: Battle, index: number): Battle =>
  withCards(battle, (play) => putOnDeck(play, index));

const changed = (value: number, change: number, max: number): number =>
  Math.min(max, Math.max(0, value + change));

const withMage = (
  battle: Battle,
  seat: number,
  change: (mage: MageState) => MageState,
): Battle => ({
  ...battle,
  mages: battle.mages.map((mage, index) => (index === seat ? change(mage) : mage)),
});

/** Adds or removes life. Never below 0; players and Gravehold never exceed their starting life. */
export function changeLife(battle: Battle, target: LifeTarget, change: number): Battle {
  switch (target.kind) {
    case 'gravehold':
      return { ...battle, graveholdLife: changed(battle.graveholdLife, change, GRAVEHOLD_LIFE) };
    case 'nemesis':
      return battle.nemesisLife === null
        ? battle
        : { ...battle, nemesisLife: changed(battle.nemesisLife, change, Infinity) };
    case 'mage':
      return withMage(battle, target.seat, (mage) => ({
        ...mage,
        life: changed(mage.life, change, MAGE_LIFE),
      }));
  }
}

/** Adds or removes tokens of the nemesis. Never below 0; changes nothing if it collects none. */
export const changeNemesisTokens = (battle: Battle, change: number): Battle =>
  battle.nemesisTokens === null
    ? battle
    : { ...battle, nemesisTokens: changed(battle.nemesisTokens, change, Infinity) };

/** Adds or removes charges of a mage. Never below 0, nor more than their power needs. */
export const changeCharges = (battle: Battle, seat: number, change: number): Battle =>
  withMage(battle, seat, (mage) => ({
    ...mage,
    charges: changed(mage.charges, change, mage.maxCharges),
  }));

/** The mage has every charge their power needs. */
export const isPowerReady = ({ charges, maxCharges }: MageState): boolean =>
  maxCharges > 0 && charges >= maxCharges;

/** Uses a mage's power, which spends all its charges. Changes nothing while charges are missing. */
export const activatePower = (battle: Battle, seat: number): Battle =>
  withMage(battle, seat, (mage) => (isPowerReady(mage) ? { ...mage, charges: 0 } : mage));

/** Focuses, opens or destroys a breach of a mage, or undoes it. Breach I has the index 0. */
export const changeMageBreach = (
  battle: Battle,
  seat: number,
  index: number,
  action: BreachAction,
): Battle =>
  withMage(battle, seat, (mage) => ({
    ...mage,
    breaches: mage.breaches.map((breach, at) =>
      at === index ? changeBreach(breach, action) : breach,
    ),
  }));
