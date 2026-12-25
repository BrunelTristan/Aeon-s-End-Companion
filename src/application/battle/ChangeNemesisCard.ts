import { changeBattleCard, type Battle } from '@domain/battle/Battle';
import type { CardCounter } from '@domain/battle/NemesisPlay';

/** Adds or removes life, shields or power tokens on a nemesis card in play. */
export class ChangeNemesisCard {
  execute(battle: Battle, index: number, counter: CardCounter, change: number): Battle {
    return changeBattleCard(battle, index, counter, change);
  }
}
