import { prepBattleSpell, type Battle } from '@domain/battle/Battle';
import type { PreppedSpell } from '@domain/battle/MageCards';

/** Preps a spell to any breach of its mage, or over two. The players know which ones can take it. */
export class PrepSpell {
  /**
   * @param index its place in the hand
   * @param breaches 0 for breach I
   */
  execute(battle: Battle, seat: number, index: number, breaches: PreppedSpell['breaches']): Battle {
    return prepBattleSpell(battle, seat, index, breaches);
  }
}
