import { activatePower, type Battle } from '@domain/battle/Battle';

/** Uses the power of a mage who has all its charges. The players apply its effect. */
export class ActivatePower {
  execute(battle: Battle, seat: number): Battle {
    return activatePower(battle, seat);
  }
}
