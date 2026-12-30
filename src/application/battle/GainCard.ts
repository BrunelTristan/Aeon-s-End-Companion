import { gainMarketCard, type Battle, type CardGain } from '@domain/battle/Battle';

/** Gives a card of the market to a mage, whoever plays. */
export class GainCard {
  execute(battle: Battle, gain: CardGain): Battle {
    return gainMarketCard(battle, gain);
  }
}
