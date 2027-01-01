import { removeExtraPileCard, type Battle } from '@domain/battle/Battle';

/** Takes the last card of the extra pile, for players who use their own cards for the mages. */
export class RemoveExtraPileCard {
  execute(battle: Battle): Battle {
    return removeExtraPileCard(battle);
  }
}
