import type { Mage } from '@domain/catalog/Mage';
import type { Nemesis } from '@domain/catalog/Nemesis';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { OwnedContent } from '@domain/collection/OwnedContent';
import { withoutBanned } from '@domain/market/bannedCards';
import { findPreset } from '@domain/market/marketPresets';
import {
  drawMarket,
  redrawPile,
  type Market,
  type MarketFailure,
} from '@domain/market/MarketSolver';
import { findReadyMadeMarket, readyMadePiles } from '@domain/market/readyMadeMarkets';
import { pickOne } from '@domain/shared/pickOne';
import type { RandomSource } from '@domain/shared/RandomSource';
import { failure, success, type Result } from '@domain/shared/Result';
import { shuffle } from '@domain/shared/shuffle';
import { findDifficultyFilter, isWithin } from './difficulty';
import { activeMageChoices, type SetupChoices } from './SetupChoices';

/** A drawn game, ready to lay out on the table. */
export interface GameSetup {
  /** The choices it was drawn from; re-draws follow them. */
  readonly choices: SetupChoices;
  readonly market: Market;
  readonly nemesis: Nemesis;
  /** One mage per player, in player order. */
  readonly mages: readonly Mage[];
}

export type SetupFailure =
  | { readonly reason: 'empty-collection' }
  | { readonly reason: 'market'; readonly market: MarketFailure }
  /** No owned nemesis has the requested difficulty. */
  | { readonly reason: 'no-nemesis' }
  | { readonly reason: 'no-other-nemesis' }
  | { readonly reason: 'not-enough-mages'; readonly needed: number; readonly available: number }
  | { readonly reason: 'no-other-mage' };

/** The content of the owned boxes, and the cards that must not be drawn. */
export interface DrawPool extends OwnedContent {
  readonly bannedIds?: ReadonlySet<string>;
}

/** The market cards that a draw may use. */
export const drawableCards = ({ cards, bannedIds = new Set() }: DrawPool): SupplyCard[] =>
  withoutBanned(cards, bannedIds);

function randomNemesisPool(pool: DrawPool, choices: SetupChoices) {
  const filter = findDifficultyFilter(choices.difficulty);
  return pool.nemeses.filter(({ difficulty }) => isWithin(filter, difficulty));
}

export function drawNemesis(
  pool: DrawPool,
  choices: SetupChoices,
  random: RandomSource,
): Result<Nemesis, SetupFailure> {
  const chosen = pool.nemeses.find(({ id }) => id === choices.nemesisId);
  if (chosen) return success(chosen);
  const nemesis = pickOne(randomNemesisPool(pool, choices), random);
  return nemesis ? success(nemesis) : failure({ reason: 'no-nemesis' });
}

/** The same character can come in several versions (Xaxos in four boxes): only one plays at a time. */
const sameCharacter = (a: Mage, b: Mage): boolean => a.name.en === b.name.en;

/** Chosen mages keep their seat; the other seats get random mages, all different characters. */
export function drawMages(
  pool: DrawPool,
  choices: SetupChoices,
  random: RandomSource,
): Result<Mage[], SetupFailure> {
  const seats = activeMageChoices(choices).map((id) => pool.mages.find((mage) => mage.id === id));
  const atTable = seats.filter((mage): mage is Mage => mage !== undefined);
  const drawn: Mage[] = [];
  for (const candidate of shuffle(pool.mages, random)) {
    if (atTable.length === seats.length) break;
    if (atTable.some((mage) => sameCharacter(mage, candidate))) continue;
    atTable.push(candidate);
    drawn.push(candidate);
  }
  if (atTable.length < seats.length) {
    return failure({
      reason: 'not-enough-mages',
      needed: seats.length,
      available: pool.mages.length,
    });
  }
  let next = 0;
  return success(seats.map((mage) => mage ?? (drawn[next++] as Mage)));
}

/** A ready-made market is chosen, not drawn: it keeps its banned cards. */
function layOutMarket(
  pool: DrawPool,
  { presetId }: SetupChoices,
  random: RandomSource,
): Result<Market, MarketFailure> {
  const readyMade = findReadyMadeMarket(presetId);
  const piles = readyMade && readyMadePiles(readyMade, pool.cards);
  return piles ? success(piles) : drawMarket(findPreset(presetId), drawableCards(pool), random);
}

export function drawGameSetup(
  pool: DrawPool,
  choices: SetupChoices,
  random: RandomSource,
): Result<GameSetup, SetupFailure> {
  if (pool.cards.length === 0) return failure({ reason: 'empty-collection' });
  const market = layOutMarket(pool, choices, random);
  if (!market.ok) return failure({ reason: 'market', market: market.error });
  const nemesis = drawNemesis(pool, choices, random);
  if (!nemesis.ok) return nemesis;
  const mages = drawMages(pool, choices, random);
  if (!mages.ok) return mages;
  return success({ choices, market: market.value, nemesis: nemesis.value, mages: mages.value });
}

/** Draws another nemesis within the difficulty filter. */
export function redrawNemesis(
  setup: GameSetup,
  pool: DrawPool,
  random: RandomSource,
): Result<GameSetup, SetupFailure> {
  const nemesis = pickOne(
    randomNemesisPool(pool, setup.choices).filter(({ id }) => id !== setup.nemesis.id),
    random,
  );
  return nemesis ? success({ ...setup, nemesis }) : failure({ reason: 'no-other-nemesis' });
}

/** Gives a player another mage, a character nobody at the table plays. */
export function redrawMage(
  setup: GameSetup,
  seat: number,
  pool: DrawPool,
  random: RandomSource,
): Result<GameSetup, SetupFailure> {
  if (!setup.mages[seat]) throw new RangeError(`No mage at seat ${seat}`);
  const mage = pickOne(
    pool.mages.filter(
      (candidate) => !setup.mages.some((seated) => sameCharacter(seated, candidate)),
    ),
    random,
  );
  if (!mage) return failure({ reason: 'no-other-mage' });
  return success({
    ...setup,
    mages: setup.mages.map((current, index) => (index === seat ? mage : current)),
  });
}

/** Replaces one market pile with another card that fits the same slot. */
export function redrawMarketPile(
  setup: GameSetup,
  index: number,
  cards: readonly SupplyCard[],
  random: RandomSource,
): Result<GameSetup, SetupFailure> {
  const market = redrawPile(setup.market, index, cards, random);
  return market.ok
    ? success({ ...setup, market: market.value })
    : failure({ reason: 'market', market: market.error });
}
