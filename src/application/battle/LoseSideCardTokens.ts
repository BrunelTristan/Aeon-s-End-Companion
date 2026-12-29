import { loseSideCardTokens, type Battle } from '@domain/battle/Battle';

/** Removes the tokens that the current side card costs the nemesis. */
export class LoseSideCardTokens {
  execute(battle: Battle): Battle {
    return loseSideCardTokens(battle);
  }
}
