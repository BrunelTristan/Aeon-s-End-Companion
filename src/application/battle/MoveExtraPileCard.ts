import {
  moveExtraPileCard,
  type BattleHistory,
  type BattleWithHistory,
} from '@domain/battle/BattleHistory';
import type { PileEnd } from '@domain/battle/ExtraPile';

/** Sends the card that was just put on the extra pile to its other end. */
export class MoveExtraPileCard {
  /** @returns null when the last action did not put a card on the extra pile */
  execute(history: BattleHistory, end: PileEnd): BattleWithHistory | null {
    return moveExtraPileCard(history, end);
  }
}
