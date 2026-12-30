import { readyBattleNextCards, type Battle } from '@domain/battle/Battle';

/**
 * Lets the players look at the next cards of the decks of some mages. Nothing changes, unless a deck
 * has too few cards: the discard pile is then turned over under it, as when drawing.
 */
export class LookAtDecks {
  execute(battle: Battle, seats: readonly number[], count: number): Battle {
    return readyBattleNextCards(battle, seats, count);
  }
}
