import { moveBattleCard, type Battle } from '@domain/battle/Battle';

/** Moves a card to another place of the nemesis deck, as cards such as Fate's Edge ask. */
export class MoveNemesisCard {
  /** @param from place in the deck, 0 for the next card, like `to` */
  execute(battle: Battle, from: number, to: number): Battle {
    return moveBattleCard(battle, from, to);
  }
}
