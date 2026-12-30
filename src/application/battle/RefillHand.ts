import { refillBattleHand, type Battle } from '@domain/battle/Battle';

/** Draws up to 5 cards in hand, at the end of the turn of a mage. */
export class RefillHand {
  execute(battle: Battle, seat: number): Battle {
    return refillBattleHand(battle, seat);
  }
}
