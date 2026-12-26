import { changeCharges, type Battle } from '@domain/battle/Battle';

/** Adds or removes charges of a mage. */
export class ChangeCharges {
  execute(battle: Battle, seat: number, change: number): Battle {
    return changeCharges(battle, seat, change);
  }
}
