import { prepBattleSpell, type Battle } from '@domain/battle/Battle';

/** Preps a spell to any breach of its mage. The players know which ones can take it. */
export class PrepSpell {
  /**
   * @param index its place in the hand
   * @param breach 0 for breach I
   */
  execute(battle: Battle, seat: number, index: number, breach: number): Battle {
    return prepBattleSpell(battle, seat, index, breach);
  }
}
