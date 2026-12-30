import { gainSideCard, type Battle, type SideCardGain } from '@domain/battle/Battle';
import type { RandomSource } from '@domain/shared/RandomSource';

/** Gives the next card of the side pile to a mage, whoever plays. */
export class GainSideCard {
  private readonly random: RandomSource;

  constructor(random: RandomSource) {
    this.random = random;
  }

  execute(battle: Battle, gain: SideCardGain): Battle {
    return gainSideCard(battle, gain, this.random);
  }
}
