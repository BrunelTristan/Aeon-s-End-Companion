import {
  undoLastAction,
  type BattleHistory,
  type UndoneBattle,
} from '@domain/battle/BattleHistory';

/** Goes back to the game as it was before the last action, whatever it was. */
export class UndoAction {
  /** @returns null when there is nothing to undo */
  execute(history: BattleHistory): UndoneBattle | null {
    return undoLastAction(history);
  }
}
