import { gainMarketCard, putOnExtraPile, type Battle } from './Battle';
import type { BattleAction } from './BattleAction';
import type { PileEnd } from './ExtraPile';
import type { GainPlace } from './MageCards';

/** How many actions the players can undo in a row. The only place that sets it. */
export const UNDO_LIMIT = 10;

export interface PastAction {
  readonly action: BattleAction;
  /** The game as it was before it. */
  readonly before: Battle;
}

/** The last actions, the oldest first. */
export type BattleHistory = readonly PastAction[];

/** A game with the actions that can still be undone. */
export interface BattleWithHistory {
  readonly battle: Battle;
  readonly history: BattleHistory;
}

/** Battles and actions are plain data, which is also how they are kept on the device. */
const isSame = <T extends Battle | BattleAction>(one: T, other: T): boolean =>
  one === other || JSON.stringify(one) === JSON.stringify(other);

/** Changes of the same counter in a row are one action: nobody undoes a big hit 1 by 1. */
const goesOn = (last: PastAction, action: BattleAction): boolean =>
  action.kind === 'count' && isSame(last.action, action);

/**
 * Remembers an action, and forgets the oldest one over the limit. What changed nothing is not
 * remembered, since undoing it would seem to do nothing: adding life to a mage who has it all, or
 * removing 1 then adding it back.
 */
export function rememberAction(
  history: BattleHistory,
  { action, before }: PastAction,
  after: Battle,
): BattleHistory {
  const last = history.at(-1);
  const merged = last && goesOn(last, action);
  const start = merged ? last.before : before;
  const older = merged ? history.slice(0, -1) : history;
  return isSame(start, after) ? older : [...older, { action, before: start }].slice(-UNDO_LIMIT);
}

/** Goes back to the game before the last action, or null when there is nothing to undo. */
export function undoLastAction(history: BattleHistory): BattleWithHistory | null {
  const last = history.at(-1);
  return last ? { battle: last.before, history: history.slice(0, -1) } : null;
}

/** Does the last action again in another way. It stays one action, which is undone at once. */
function redoLast(
  history: BattleHistory,
  { before }: PastAction,
  action: BattleAction,
  battle: Battle,
): BattleWithHistory {
  return { battle, history: rememberAction(history.slice(0, -1), { action, before }, battle) };
}

/**
 * Sends the card that was just gained to another place.
 *
 * @returns null when the last action did not gain a card
 */
export function moveGainedCard(history: BattleHistory, place: GainPlace): BattleWithHistory | null {
  const last = history.at(-1);
  if (last?.action.kind !== 'gainCard') return null;
  const action = { ...last.action, place };
  return redoLast(history, last, action, gainMarketCard(last.before, action));
}

/**
 * Sends the card that was just put on the extra pile to one of its ends.
 *
 * @returns null when the last action did not put a card on it
 */
export function moveExtraPileCard(history: BattleHistory, end: PileEnd): BattleWithHistory | null {
  const last = history.at(-1);
  if (last?.action.kind !== 'putOnExtraPile') return null;
  const action = { ...last.action, end };
  return redoLast(history, last, action, putOnExtraPile(last.before, action));
}
