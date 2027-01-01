import type { NemesisTokenLimits } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { PILE_SIZES } from '@domain/market/pileSizes';
import { playerCards, type PlayerCardSource } from '@domain/catalog/PlayerCard';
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
  canHoldSpells,
  changeBreach,
  endBreachTurn,
  startBreach,
  type Breach,
  type BreachAction,
} from './Breach';
import {
  castSpell,
  destroyMageCard,
  discardPrepped,
  drawMageCard,
  gainMageCard,
  moveMageCard,
  prepSpell,
  readyNextCards,
  refillHand,
  shuffleDiscardedIn,
  startMageCards,
  type DestroyZone,
  type GainPlace,
  type MageCardMove,
  type MageCards,
  type PreppedSpell,
} from './MageCards';
import {
  acceptsCard,
  awaitsFirstCards,
  createExtraPile,
  putOnPile,
  type ExtraPile,
  type PileEnd,
} from './ExtraPile';
import { moveDeckCard, putOnDeck, showDeckCard } from './NemesisDeckMoves';
import {
  changeCounter,
  createNemesisPlay,
  discardFromPlay,
  discardTopCard,
  endNemesisTurn,
  knowsEveryCard,
  nemesisStep,
  resolveNextCard,
  returnToPlay,
  startNemesisTurn,
  type CardCounter,
  type NemesisPlay,
  type NemesisStep,
} from './NemesisPlay';
import {
  createSideDeck,
  drawSideCard,
  sideDrawCause,
  type SideDrawCause,
  type SideDeck,
} from './SideDeck';
import { createSidePile, returnToSidePile, staysWithMages, type SidePile } from './SidePile';

export const GRAVEHOLD_LIFE = 30;
export const MAGE_LIFE = 10;

export interface MageState {
  readonly life: number;
  readonly charges: number;
  /** Charges the mage's power needs, which are also the most they can have. */
  readonly maxCharges: number;
  /** Breaches I to IV; null for one that the mage does not have. */
  readonly breaches: readonly (Breach | null)[];
  readonly cards: MageCards;
}

/** The cards left in a market pile. */
export interface PileCount {
  readonly count: number;
  /** Cards of the full pile, which are also the most it can have. */
  readonly max: number;
}

/**
 * What changes while playing. It holds no catalogue content: names and texts come from the
 * GameSetup it was started from, whose `mages` and `market` have the same order.
 */
export interface Battle {
  readonly graveholdLife: number;
  /** Null for a nemesis without a life total, which is beaten another way. */
  readonly nemesisLife: number | null;
  /** Fury, husks, … or generic tokens. Null for a nemesis that collects none. */
  readonly nemesisTokens: number | null;
  /** The fewest and the most tokens the nemesis can have. Empty without a rule about it. */
  readonly nemesisTokenLimits: NemesisTokenLimits;
  /** Null when the players use their own nemesis deck. */
  readonly nemesisCards: NemesisPlay | null;
  /** Null for a nemesis without a side deck, or when the players use their own cards. */
  readonly sideDeck: SideDeck | null;
  /** Null for a nemesis that gives no side card to the players. */
  readonly sidePile: SidePile | null;
  /** Null for a nemesis that adds no pile to the market. */
  readonly extraPile: ExtraPile | null;
  readonly mages: readonly MageState[];
  readonly market: readonly PileCount[];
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
 * The first moment of a game: full life, no charge, full market piles and a shuffled turn order deck. The
 * extra pile of the nemesis takes its first cards from the market.
 *
 * @param nemesisDeck next card first; null when the players use their own
 * @param sideCards what makes up the side deck and the side pile of the nemesis, if it has them
 */
export const startBattle = (
  setup: GameSetup,
  random: RandomSource,
  nemesisDeck: readonly NemesisCard[] | null = null,
  sideCards: readonly NemesisCard[] = [],
): Battle => {
  const extraPile = createExtraPile(
    setup.nemesis.extraPile,
    setup.market,
    setup.choices.difficultyMode,
  );
  return {
    graveholdLife: GRAVEHOLD_LIFE,
    nemesisLife: setup.nemesis.health ?? null,
    nemesisTokens: startingTokens(setup),
    nemesisTokenLimits: { min: setup.nemesis.token?.min, max: setup.nemesis.token?.max },
    nemesisCards: nemesisDeck && createNemesisPlay(nemesisDeck),
    sideDeck:
      nemesisDeck &&
      createSideDeck(setup.nemesis.sideDeck, sideCards, setup.choices.difficultyMode),
    // Also with their own nemesis deck: these cards go in the decks of the mages.
    sidePile: createSidePile(
      setup.nemesis.sidePile,
      sideCards,
      setup.choices.difficultyMode,
      random,
    ),
    extraPile,
    mages: setup.mages.map((mage) => ({
      life: MAGE_LIFE,
      charges: 0,
      maxCharges: mage.charges,
      breaches: mage.breaches.map(startBreach),
      cards: startMageCards(mage),
    })),
    market: setup.market.map(({ card }) => ({
      count: PILE_SIZES[card.type] - (extraPile?.cards.includes(card.id) ? 1 : 0),
      max: PILE_SIZES[card.type],
    })),
    turnOrder: createTurnOrder(setup.choices.playerCount, random),
  };
};

/** What is left to do before the nemesis turn can end. */
export type BattleStep =
  | NemesisStep
  /** The current card draws another side card after this one. */
  | { readonly next: 'side-card'; readonly position: number; readonly total: number }
  /** The nemesis has enough tokens to draw a side card at the end of its turn. */
  | { readonly next: 'last-side-card' };

/** The tokens the current side card costs the nemesis, already removed or not: never more than it can lose. */
export const sideCardLoss = ({ sideDeck, nemesisTokens, nemesisTokenLimits }: Battle): number =>
  sideDeck?.current
    ? (sideDeck.current.tokensLost ??
      Math.min(sideDeck.rule.tokensLost, (nemesisTokens ?? 0) - (nemesisTokenLimits.min ?? 0)))
    : 0;

/** The players removed the tokens of the current side card. */
export const isSideCardPaid = ({ sideDeck }: Battle): boolean =>
  (sideDeck?.current?.tokensLost ?? null) !== null;

/** Removes the tokens of the current side card, once. Only the players do it: going on does not. */
export function loseSideCardTokens(battle: Battle): Battle {
  const { sideDeck } = battle;
  const loss = sideCardLoss(battle);
  if (!sideDeck?.current || isSideCardPaid(battle) || loss === 0) return battle;
  return {
    ...changeNemesisTokens(battle, -loss),
    sideDeck: { ...sideDeck, current: { ...sideDeck.current, tokensLost: loss } },
  };
}

/** Counts the tokens that the players still have to remove for the current side card as lost. */
const awaitsLastSideCard = (battle: Battle): boolean => {
  const { sideDeck, nemesisCards, nemesisTokens } = battle;
  if (!sideDeck || sideDeck.lastDrawn || !nemesisCards?.turn) return false;
  const toLose = isSideCardPaid(battle) ? 0 : sideCardLoss(battle);
  return (nemesisTokens ?? 0) - toLose >= sideDeck.rule.from;
};

/** The next step of the nemesis turn, or null when the next turn can be drawn. */
export function battleStep(battle: Battle): BattleStep | null {
  const { nemesisCards, sideDeck } = battle;
  if (!nemesisCards) return null;
  const sideCard = sideDeck?.current;
  if (sideCard && sideCard.position < sideCard.total) {
    return { next: 'side-card', position: sideCard.position, total: sideCard.total };
  }
  return (
    nemesisStep(nemesisCards) ?? (awaitsLastSideCard(battle) ? { next: 'last-side-card' } : null)
  );
}

/** The current side card is resolved: it goes back into the side deck. */
const finishSideCard = (battle: Battle): Battle =>
  battle.sideDeck?.current
    ? { ...battle, sideDeck: { ...battle.sideDeck, current: null } }
    : battle;

const withSideCard = (
  battle: Battle,
  cause: SideDrawCause,
  position: number,
  random: RandomSource,
): Battle => ({
  ...battle,
  sideDeck: battle.sideDeck && drawSideCard(battle.sideDeck, cause, position, random),
});

/**
 * Draws the side card of the card to resolve now. Takes it back when that card no longer asks for
 * it, as when the players give a token back to a power.
 */
function drawSideCardIfDue(battle: Battle, random: RandomSource): Battle {
  const { nemesisCards, sideDeck } = battle;
  if (!nemesisCards || !sideDeck || sideDeck.current?.by === null) return battle;
  const cause = sideDrawCause(nemesisCards);
  if (cause?.by === sideDeck.current?.by) return battle;
  return cause
    ? withSideCard(battle, cause, 1, random)
    : { ...battle, sideDeck: { ...sideDeck, current: null } };
}

/**
 * Draws the next turn. Changes nothing while the nemesis turn has a card left to resolve, side cards
 * included, nor while the extra pile waits for its first cards.
 */
export function drawBattleTurn(before: Battle, random: RandomSource): Battle {
  if (battleStep(before) || awaitsFirstCards(before.extraPile)) return before;
  const battle = finishSideCard(before);
  const { nemesisCards, sideDeck } = battle;
  const turnOrder = drawTurn(battle.turnOrder, random);
  const begin = currentTurn(turnOrder)?.kind === 'nemesis' ? startNemesisTurn : endNemesisTurn;
  const next: Battle = {
    ...battle,
    turnOrder,
    nemesisCards: nemesisCards && begin(nemesisCards),
    sideDeck: sideDeck && { ...sideDeck, lastDrawn: false },
    mages: battle.mages.map((mage) => ({
      ...mage,
      breaches: mage.breaches.map((breach) => breach && endBreachTurn(breach)),
    })),
  };
  return drawSideCardIfDue(next, random);
}

/** The game without the nemesis cards of the app, for players who use their own. */
export const withoutNemesisCards = (battle: Battle): Battle => ({
  ...battle,
  nemesisCards: null,
  sideDeck: null,
});

/**
 * Draws the next turn for players who use their own nemesis cards: nothing has to be resolved in the
 * app first. The cards of the app wait as they are, out of any nemesis turn.
 */
export function drawTurnWithOwnNemesisCards(battle: Battle, random: RandomSource): Battle {
  const { nemesisCards, sideDeck } = battle;
  return {
    ...drawBattleTurn(withoutNemesisCards(battle), random),
    nemesisCards: nemesisCards && endNemesisTurn(nemesisCards),
    sideDeck: sideDeck && { ...sideDeck, current: null, lastDrawn: false },
  };
}

const withCards = (battle: Battle, change: (play: NemesisPlay) => NemesisPlay): Battle =>
  battle.nemesisCards ? { ...battle, nemesisCards: change(battle.nemesisCards) } : battle;

/** Goes to the next card of the nemesis turn, side cards included. */
export function resolveBattleCard(before: Battle, random: RandomSource): Battle {
  const step = battleStep(before);
  if (!step) return before;
  const battle = finishSideCard(before);
  switch (step.next) {
    case 'side-card': {
      const { by = null } = before.sideDeck?.current ?? {};
      return withSideCard(battle, { by, total: step.total }, step.position + 1, random);
    }
    case 'last-side-card':
      return withSideCard(battle, { by: null, total: 1 }, 1, random);
    default:
      return drawSideCardIfDue(withCards(battle, resolveNextCard), random);
  }
}

export const changeBattleCard = (
  battle: Battle,
  index: number,
  counter: CardCounter,
  change: number,
  random: RandomSource,
): Battle =>
  drawSideCardIfDue(
    withCards(battle, (play) => changeCounter(play, index, counter, change)),
    random,
  );

/** Discards a nemesis card in play. The side card it was drawing goes back into the side deck. */
export const discardBattleCard = (battle: Battle, index: number, random: RandomSource): Battle =>
  drawSideCardIfDue(
    withCards(battle, (play) => discardFromPlay(play, index)),
    random,
  );

export const discardTopBattleCard = (battle: Battle): Battle => withCards(battle, discardTopCard);

export const returnBattleCard = (battle: Battle, index: number, random: RandomSource): Battle =>
  drawSideCardIfDue(
    withCards(battle, (play) => returnToPlay(play, index)),
    random,
  );

/** Reveals a card of the nemesis deck, 0 being the next one. */
export const showBattleCard = (battle: Battle, index: number): Battle =>
  withCards(battle, (play) => showDeckCard(play, index));

/** Moves a card of the nemesis deck to another place. */
export const moveBattleCard = (battle: Battle, from: number, to: number): Battle =>
  withCards(battle, (play) => moveDeckCard(play, from, to));

/** Puts a nemesis card in play on top of its deck. */
export const putBattleCardOnDeck = (battle: Battle, index: number): Battle =>
  withCards(battle, (play) => putOnDeck(play, index));

/** Whether the catalogue still has every card of the game. */
export const knowsBattleCards = (
  { nemesisCards, sideDeck, sidePile, extraPile, mages }: Battle,
  catalog: PlayerCardSource,
): boolean => {
  const known = catalog.nemesisCards;
  const ofPlayers = new Set(playerCards(catalog).map(({ id }) => id));
  return (
    (!nemesisCards || knowsEveryCard(nemesisCards, known)) &&
    (!sideDeck || sideDeck.cards.every((cardId) => known.some(({ id }) => id === cardId))) &&
    (!sidePile || sidePile.allCards.every((cardId) => ofPlayers.has(cardId))) &&
    (!extraPile ||
      [...extraPile.cards, ...extraPile.missing].every((cardId) => ofPlayers.has(cardId))) &&
    mages.every(({ cards }) =>
      [
        ...cards.hand,
        ...cards.deck,
        ...cards.discarded,
        ...cards.prepped.map(({ cardId }) => cardId),
      ].every((cardId) => ofPlayers.has(cardId)),
    )
  );
};

const changed = (value: number, change: number, max: number, min = 0): number =>
  Math.min(max, Math.max(min, value + change));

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

/** Adds or removes tokens of the nemesis, within its limits. Changes nothing if it collects none. */
export function changeNemesisTokens(battle: Battle, change: number): Battle {
  const { nemesisTokens, nemesisTokenLimits } = battle;
  if (nemesisTokens === null) return battle;
  const { min, max = Infinity } = nemesisTokenLimits;
  return { ...battle, nemesisTokens: changed(nemesisTokens, change, max, min) };
}

/** Adds or removes charges of a mage. Never below 0, nor more than their power needs. */
export const changeCharges = (battle: Battle, seat: number, change: number): Battle =>
  withMage(battle, seat, (mage) => ({
    ...mage,
    charges: changed(mage.charges, change, mage.maxCharges),
  }));

/** Adds or removes cards of a market pile. Never below 0, nor more than the full pile. */
export const changeMarketPile = (battle: Battle, index: number, change: number): Battle => ({
  ...battle,
  market: battle.market.map((pile, at) =>
    at === index ? { ...pile, count: changed(pile.count, change, pile.max) } : pile,
  ),
});

/** A card that goes from the market to the extra pile. */
export interface ExtraPilePut {
  /** Place of its pile in the market. */
  readonly index: number;
  readonly cardId: string;
  readonly end: PileEnd;
}

/**
 * Moves a card from its market pile to the extra pile. Changes nothing when the market pile is empty,
 * or when the extra pile still waits for other cards.
 */
export const putOnExtraPile = (battle: Battle, { index, cardId, end }: ExtraPilePut): Battle =>
  battle.extraPile && acceptsCard(battle.extraPile, cardId) && battle.market[index]?.count
    ? {
        ...changeMarketPile(battle, index, -1),
        extraPile: putOnPile(battle.extraPile, cardId, end),
      }
    : battle;

/** Takes the last card of the extra pile. Changes nothing when there is none, or before it is filled. */
export const removeExtraPileCard = (battle: Battle): Battle =>
  battle.extraPile?.cards.length && !awaitsFirstCards(battle.extraPile)
    ? { ...battle, extraPile: { ...battle.extraPile, cards: battle.extraPile.cards.slice(1) } }
    : battle;

/**
 * Gravehold suffers damage instead of a card for the extra pile. Changes nothing while the market
 * pile has a card left, nor before the first turn: the players take a card of another pile.
 */
export const sufferEmptyMarketPile = (battle: Battle, index: number): Battle =>
  battle.extraPile && !awaitsFirstCards(battle.extraPile) && battle.market[index]?.count === 0
    ? changeLife(battle, { kind: 'gravehold' }, -battle.extraPile.rule.emptyDamage)
    : battle;

/** The mage has every charge their power needs. */
export const isPowerReady = ({ charges, maxCharges }: MageState): boolean =>
  maxCharges > 0 && charges >= maxCharges;

/** Uses a mage's power, which spends all its charges. Changes nothing while charges are missing. */
export const activatePower = (battle: Battle, seat: number): Battle =>
  withMage(battle, seat, (mage) => (isPowerReady(mage) ? { ...mage, charges: 0 } : mage));

const withMageCards = (
  battle: Battle,
  seat: number,
  change: (cards: MageCards) => MageCards,
): Battle => withMage(battle, seat, (mage) => ({ ...mage, cards: change(mage.cards) }));

/** Moves a card of a mage, given its place in the pile it comes from. */
export const moveBattleMageCard = (
  battle: Battle,
  seat: number,
  move: MageCardMove,
  index: number,
): Battle => withMageCards(battle, seat, (cards) => moveMageCard(cards, move, index));

/**
 * Preps a card in hand to a breach of the same mage, or over two of them, closed or not. Breach I has
 * the index 0.
 */
export const prepBattleSpell = (
  battle: Battle,
  seat: number,
  index: number,
  breaches: PreppedSpell['breaches'],
): Battle =>
  breaches.every((breach) => canHoldSpells(battle.mages[seat]?.breaches[breach]))
    ? withMageCards(battle, seat, (cards) => prepSpell(cards, index, breaches))
    : battle;

/** Casts a spell of a mage, given its place among the prepped ones. */
export const castBattleSpell = (battle: Battle, seat: number, index: number): Battle =>
  withMageCards(battle, seat, (cards) => castSpell(cards, index));

/** A card of a mage to destroy. */
export interface CardDestruction {
  readonly seat: number;
  readonly from: DestroyZone;
  /** Its place in the pile it comes from. */
  readonly index: number;
  /** The mage whose discard pile takes it. Only for a side card that stays with the mages. */
  readonly toSeat?: number | undefined;
}

/**
 * Destroys a card of a mage. A side card goes to the bottom of the side pile, or to the discard pile
 * of the chosen mage: then, nothing changes until the players choose one.
 */
export function destroyBattleMageCard(
  battle: Battle,
  { seat, from, index, toSeat }: CardDestruction,
): Battle {
  const cardId = battle.mages[seat]?.cards[from][index];
  if (cardId === undefined) return battle;
  const { sidePile } = battle;
  const destroyed = withMageCards(battle, seat, (cards) => destroyMageCard(cards, from, index));
  if (staysWithMages(sidePile, cardId)) {
    return toSeat === undefined || !battle.mages[toSeat]
      ? battle
      : withMageCards(destroyed, toSeat, (cards) => gainMageCard(cards, cardId, 'discarded'));
  }
  return { ...destroyed, sidePile: sidePile && returnToSidePile(sidePile, cardId) };
}

/**
 * Where a side card that a mage gains can go: on top of the deck, in hand, or `shuffled`: on top of
 * the deck, then the discard pile is shuffled into it.
 */
export const SIDE_GAIN_PLACES = ['deck', 'shuffled', 'hand'] as const;
export type SideGainPlace = (typeof SIDE_GAIN_PLACES)[number];

export interface SideCardGain {
  readonly seat: number;
  readonly place: SideGainPlace;
}

/** Gives the next card of the side pile to a mage. Changes nothing when the pile is empty. */
export function gainSideCard(
  battle: Battle,
  { seat, place }: SideCardGain,
  random: RandomSource,
): Battle {
  const { sidePile } = battle;
  const [cardId, ...cards] = sidePile?.cards ?? [];
  if (!sidePile || cardId === undefined || !battle.mages[seat]) return battle;
  return withMageCards({ ...battle, sidePile: { ...sidePile, cards } }, seat, (mageCards) =>
    place === 'shuffled'
      ? shuffleDiscardedIn(gainMageCard(mageCards, cardId, 'deck'), random)
      : gainMageCard(mageCards, cardId, place),
  );
}

/** Gravehold suffers damage instead of a side card to gain. Changes nothing while a card is left. */
export const sufferEmptySidePile = (battle: Battle): Battle =>
  battle.sidePile?.cards.length === 0
    ? changeLife(battle, { kind: 'gravehold' }, -battle.sidePile.rule.emptyDamage)
    : battle;

/** A card of the market that a mage gains. */
export interface CardGain {
  readonly seat: number;
  /** Place of its pile in the market; null for the last card of the extra pile. */
  readonly index: number | null;
  readonly cardId: string;
  readonly place: GainPlace;
}

/** Moves a card from its pile to the cards of a mage. Changes nothing when the pile does not have it. */
export function gainMarketCard(battle: Battle, { seat, index, cardId, place }: CardGain): Battle {
  const available =
    index === null
      ? battle.extraPile?.cards[0] === cardId && !awaitsFirstCards(battle.extraPile)
      : battle.market[index]?.count;
  if (!available || !battle.mages[seat]) return battle;
  const taken = index === null ? removeExtraPileCard(battle) : changeMarketPile(battle, index, -1);
  return withMageCards(taken, seat, (cards) => gainMageCard(cards, cardId, place));
}

/** Gets the next cards of these mages ready to be looked at, which may turn a discard pile over. */
export const readyBattleNextCards = (
  battle: Battle,
  seats: readonly number[],
  count: number,
): Battle =>
  seats.reduce(
    (ready, seat) => withMageCards(ready, seat, (cards) => readyNextCards(cards, count)),
    battle,
  );

export const drawBattleMageCard = (battle: Battle, seat: number): Battle =>
  withMageCards(battle, seat, drawMageCard);

export const refillBattleHand = (battle: Battle, seat: number): Battle =>
  withMageCards(battle, seat, refillHand);

/** Shuffles the discard pile of a mage into their deck. An empty one still shuffles the deck. */
export const shuffleBattleMageDeck = (battle: Battle, seat: number, random: RandomSource): Battle =>
  withMageCards(battle, seat, (cards) => shuffleDiscardedIn(cards, random));

/** Focuses, opens or destroys a breach of a mage, which discards its spells. Breach I has the index 0. */
export const changeMageBreach = (
  battle: Battle,
  seat: number,
  index: number,
  action: BreachAction,
): Battle =>
  withMage(battle, seat, (mage) => ({
    ...mage,
    breaches: mage.breaches.map((breach, at) =>
      breach && at === index ? changeBreach(breach, action) : breach,
    ),
    cards: action === 'destroy' ? discardPrepped(mage.cards, index) : mage.cards,
  }));
