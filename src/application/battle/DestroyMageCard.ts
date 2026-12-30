import { destroyBattleMageCard, type Battle } from '@domain/battle/Battle';
import type { DestroyZone } from '@domain/battle/MageCards';

/** Removes a card of a mage from the game: in hand, in the discard pile or on top of the deck. */
export class DestroyMageCard {
  execute(battle: Battle, seat: number, from: DestroyZone, index: number): Battle {
    return destroyBattleMageCard(battle, seat, from, index);
  }
}
