import { sufferEmptySidePile, type Battle } from '@domain/battle/Battle';

/** Deals the damage that replaces a side card to gain, once the side pile is empty. */
export class SufferEmptySidePile {
  execute(battle: Battle): Battle {
    return sufferEmptySidePile(battle);
  }
}
