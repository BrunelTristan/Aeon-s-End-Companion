import { changeNemesisTokens, type Battle } from '@domain/battle/Battle';

/** Adds or removes tokens that the nemesis collects, such as Fury or husks. */
export class ChangeNemesisTokens {
  execute(battle: Battle, change: number): Battle {
    return changeNemesisTokens(battle, change);
  }
}
