import { changeBattleCard, type Battle } from '@domain/battle/Battle';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Adds or removes life, shields or power tokens on a nemesis card in play. */
export class ChangeNemesisCard {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle, index: number, counter: CardCounter, change: number): Battle {
    return changeBattleCard(battle, index, counter, change, this.random);
  }
}
