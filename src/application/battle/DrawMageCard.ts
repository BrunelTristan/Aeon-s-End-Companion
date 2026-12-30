import { drawBattleMageCard, type Battle } from '@domain/battle/Battle';

/** Draws a card for a mage, as some effects ask. */
export class DrawMageCard {
  execute(battle: Battle, seat: number): Battle {
    return drawBattleMageCard(battle, seat);
  }
}
