import { discardTopBattleCard, type Battle } from '@domain/battle/Battle';

/** Discards the next card of the nemesis deck, as cards such as Vex ask. */
export class DiscardTopNemesisCard {
  execute(battle: Battle): Battle {
    return discardTopBattleCard(battle);
  }
}
