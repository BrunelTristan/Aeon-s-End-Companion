import { putBattleCardOnDeck, type Battle } from '@domain/battle/Battle';

/** Puts a nemesis card in play on top of its deck, as Dimensional Key asks. */
export class PutNemesisCardOnDeck {
  /** @param index its place in play */
  execute(battle: Battle, index: number): Battle {
    return putBattleCardOnDeck(battle, index);
  }
}
