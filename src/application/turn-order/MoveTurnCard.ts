import type { Battle } from '@domain/battle/Battle';
import { moveCard } from '@domain/turn-order/TurnOrderPiles';

/** Moves a card to another place of the turn order draw pile. */
export class MoveTurnCard {
  /** @param from place in the draw pile, 0 for the next card, like `to` */
  execute(battle: Battle, from: number, to: number): Battle {
    return { ...battle, turnOrder: moveCard(battle.turnOrder, from, to) };
  }
}
