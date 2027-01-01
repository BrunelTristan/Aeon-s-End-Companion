import { sufferEmptyMarketPile, type Battle } from '@domain/battle/Battle';

/** Deals the damage that replaces a card for the extra pile, once its market pile is empty. */
export class SufferEmptyMarketPile {
  execute(battle: Battle, index: number): Battle {
    return sufferEmptyMarketPile(battle, index);
  }
}
