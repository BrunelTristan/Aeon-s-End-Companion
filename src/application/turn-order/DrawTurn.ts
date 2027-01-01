import { drawBattleTurn, drawTurnWithOwnNemesisCards, type Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Draws the next turn order card; at the end of a round the deck is shuffled first. */
export class DrawTurn {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  /** @param ownNemesisCards the players use their own nemesis cards instead of those of the app */
  execute(battle: Battle, ownNemesisCards = false): Battle {
    return ownNemesisCards
      ? drawTurnWithOwnNemesisCards(battle, this.random)
      : drawBattleTurn(battle, this.random);
  }
}
