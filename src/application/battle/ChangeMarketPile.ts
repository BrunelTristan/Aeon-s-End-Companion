import { changeMarketPile, type Battle } from '@domain/battle/Battle';

/** Takes cards from a market pile, or puts them back. */
export class ChangeMarketPile {
  execute(battle: Battle, index: number, change: number): Battle {
    return changeMarketPile(battle, index, change);
  }
}
