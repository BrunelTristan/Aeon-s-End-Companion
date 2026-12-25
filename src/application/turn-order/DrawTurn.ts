import { drawBattleTurn, type Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Draws the next turn order card; at the end of a round the deck is shuffled first. */
export class DrawTurn {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle): Battle {
    return drawBattleTurn(battle, this.random);
  }
}
