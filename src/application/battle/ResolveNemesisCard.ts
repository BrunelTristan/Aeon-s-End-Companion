import { resolveBattleCard, type Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** The current card of the nemesis turn is resolved: goes to the next one or to a side card, or reveals the new card. */
export class ResolveNemesisCard {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle): Battle {
    return resolveBattleCard(battle, this.random);
  }
}
