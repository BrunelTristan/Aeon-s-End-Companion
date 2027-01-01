import { destroyBattleMageCard, type Battle, type CardDestruction } from '@domain/battle/Battle';

/** Destroys a card of a mage, which leaves the game unless the nemesis has another rule for it. */
export class DestroyMageCard {
  execute(battle: Battle, destruction: CardDestruction): Battle {
    return destroyBattleMageCard(battle, destruction);
  }
}
