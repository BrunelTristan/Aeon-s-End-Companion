import { shuffleBattleMageDeck, type Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Shuffles the discard pile of a mage into their deck, as some nemesis cards say. */
export class ShuffleMageDeck {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle, seat: number): Battle {
    return shuffleBattleMageDeck(battle, seat, this.random);
  }
}
