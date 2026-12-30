import { discardBattleCard, type Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Discards a nemesis card in play, as when the players pay the cost printed on a power or cancel a new card. */
export class DiscardNemesisCard {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle, index: number): Battle {
    return discardBattleCard(battle, index, this.random);
  }
}
