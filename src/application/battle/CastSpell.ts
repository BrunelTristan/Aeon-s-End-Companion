import { castBattleSpell, type Battle } from '@domain/battle/Battle';

/** Casts a prepped spell of any mage, which discards it. The players apply its effect. */
export class CastSpell {
  /** @param index its place among the prepped spells of the mage */
  execute(battle: Battle, seat: number, index: number): Battle {
    return castBattleSpell(battle, seat, index);
  }
}
