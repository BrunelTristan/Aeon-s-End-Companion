import { changeLife, type Battle, type LifeTarget } from '@domain/battle/Battle';

/** Adds or removes life of Gravehold, the nemesis or a mage. */
export class ChangeLife {
  execute(battle: Battle, target: LifeTarget, change: number): Battle {
    return changeLife(battle, target, change);
  }
}
