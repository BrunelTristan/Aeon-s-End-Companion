import { discardBattleCard, type Battle } from '@domain/battle/Battle';

/** Discards a nemesis card in play, as when the players pay the cost printed on a power. */
export class DiscardNemesisCard {
  execute(battle: Battle, index: number): Battle {
    return discardBattleCard(battle, index);
  }
}
