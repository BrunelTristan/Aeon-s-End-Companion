import { changeMageBreach, type Battle } from '@domain/battle/Battle';
import type { BreachAction } from '@domain/battle/Breach';

/** Focuses, opens or destroys a breach of a mage, or undoes it. The players pay its cost. */
export class ChangeBreach {
  /** @param index 0 for breach I */
  execute(battle: Battle, seat: number, index: number, action: BreachAction): Battle {
    return changeMageBreach(battle, seat, index, action);
  }
}
