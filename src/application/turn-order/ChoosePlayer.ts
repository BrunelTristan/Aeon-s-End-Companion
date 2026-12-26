import type { Battle } from '@domain/battle/Battle';
import { choosePlayer } from '@domain/turn-order/TurnOrder';

/** Gives the turn of a wild card to the player at a seat. Only the first choice counts. */
export class ChoosePlayer {
  execute(battle: Battle, seat: number): Battle {
    return { ...battle, turnOrder: choosePlayer(battle.turnOrder, seat) };
  }
}
