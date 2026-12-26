import type { Battle } from '@domain/battle/Battle';
import { showCards } from '@domain/turn-order/TurnOrderPiles';

/** Reveals cards of the turn order draw pile. They stay known until the next shuffle. */
export class ShowTurnCards {
  /** @param which place in the draw pile, 0 for the next card */
  execute(battle: Battle, which: number | 'all'): Battle {
    return { ...battle, turnOrder: showCards(battle.turnOrder, which) };
  }
}
