import { resolveBattleCard, type Battle } from '@domain/battle/Battle';

/** The current card of the nemesis turn is resolved: goes to the next one, or reveals the new card. */
export class ResolveNemesisCard {
  execute(battle: Battle): Battle {
    return resolveBattleCard(battle);
  }
}
