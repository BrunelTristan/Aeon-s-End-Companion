import { castBattleSpell, type Battle } from '@domain/battle/Battle';

/** Casts a prepped spell of any mage, which discards it. The players apply its effect. */
export class CastSpell {
  /**
   * @param breach 0 for breach I
   * @param index its place in the breach
   */
  execute(battle: Battle, seat: number, breach: number, index: number): Battle {
    return castBattleSpell(battle, seat, breach, index);
  }
}
