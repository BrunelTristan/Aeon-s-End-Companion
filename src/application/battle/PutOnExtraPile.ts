import { putOnExtraPile, type Battle, type ExtraPilePut } from '@domain/battle/Battle';

/** Moves a card from its market pile to the extra pile, as when the nemesis devours it. */
export class PutOnExtraPile {
  execute(battle: Battle, put: ExtraPilePut): Battle {
    return putOnExtraPile(battle, put);
  }
}
