import { showBattleCard, type Battle } from '@domain/battle/Battle';

/** Reveals a card of the nemesis deck, as cards such as Scrying Bolt ask. */
export class ShowNemesisCard {
  /** @param index place in the deck, 0 for the next card */
  execute(battle: Battle, index: number): Battle {
    return showBattleCard(battle, index);
  }
}
