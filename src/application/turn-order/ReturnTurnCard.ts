import type { Battle } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';
import { returnCard, type DeckPlace } from '@domain/turn-order/TurnOrderPiles';

/** Puts a discarded turn order card back in the draw pile: on top, at the bottom or shuffled in. */
export class ReturnTurnCard {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  /** @param index place in the discard pile, 0 for the first card drawn */
  execute(battle: Battle, index: number, place: DeckPlace): Battle {
    return { ...battle, turnOrder: returnCard(battle.turnOrder, index, place, this.random) };
  }
}
