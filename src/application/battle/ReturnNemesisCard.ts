import { returnBattleCard, type Battle } from '@domain/battle/Battle';

/** Puts a card of the nemesis discard pile back into play, as cards such as Awaken ask. */
export class ReturnNemesisCard {
  execute(battle: Battle, index: number): Battle {
    return returnBattleCard(battle, index);
  }
}
