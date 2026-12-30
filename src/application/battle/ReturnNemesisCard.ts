import { returnBattleCard, type Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Puts a card of the nemesis discard pile back into play, as cards such as Awaken ask. */
export class ReturnNemesisCard {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle, index: number): Battle {
    return returnBattleCard(battle, index, this.random);
  }
}
