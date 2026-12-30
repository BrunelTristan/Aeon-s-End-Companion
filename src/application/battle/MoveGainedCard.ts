import {
  moveGainedCard,
  type BattleHistory,
  type BattleWithHistory,
} from '@domain/battle/BattleHistory';
import type { GainPlace } from '@domain/battle/MageCards';

/** Sends the card that was just gained to the discard pile, the deck or the hand instead. */
export class MoveGainedCard {
  /** @returns null when the last action did not gain a card */
  execute(history: BattleHistory, place: GainPlace): BattleWithHistory | null {
    return moveGainedCard(history, place);
  }
}
