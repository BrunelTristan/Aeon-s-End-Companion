import type { Battle } from '@domain/battle/Battle';
import { resolveSideBoard } from '@domain/battle/SideBoard';
import type { SideBoard } from '@domain/catalog/Nemesis';

/** Does what the current line of the nemesis' side board says, as far as the app can. */
export class ResolveSideBoard {
  execute(battle: Battle, board: SideBoard): Battle {
    return resolveSideBoard(battle, board);
  }
}
