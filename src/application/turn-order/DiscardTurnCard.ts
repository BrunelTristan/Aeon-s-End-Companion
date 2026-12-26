import type { Battle } from '@domain/battle/Battle';
import { discardCard } from '@domain/turn-order/TurnOrderPiles';

/** Discards a card of the turn order draw pile, without giving its turn. */
export class DiscardTurnCard {
  /** @param index place in the draw pile, 0 for the next card */
  execute(battle: Battle, index: number): Battle {
    return { ...battle, turnOrder: discardCard(battle.turnOrder, index) };
  }
}
