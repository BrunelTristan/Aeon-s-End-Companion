import { moveBattleMageCard, type Battle } from '@domain/battle/Battle';
import type { MageCardMove } from '@domain/battle/MageCards';

/** Discards, preps, casts or takes back a card of a mage. */
export class MoveMageCard {
  execute(battle: Battle, seat: number, move: MageCardMove, index: number): Battle {
    return moveBattleMageCard(battle, seat, move, index);
  }
}
