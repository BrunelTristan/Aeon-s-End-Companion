import type { GameSetup } from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import { createTurnOrder, drawTurn, type TurnOrder } from '@domain/turn-order/TurnOrder';

export const GRAVEHOLD_LIFE = 30;
export const MAGE_LIFE = 10;

export interface Breach {
  readonly opened: boolean;
  /** How many times a closed breach was focused; each focus turns it by a quarter. */
  readonly quarterTurns: number;
}

export interface MageState {
  readonly life: number;
  readonly charges: number;
  /** Breaches I to IV. */
  readonly breaches: readonly Breach[];
}

/**
 * What changes while playing. It holds no catalogue content: names and texts come from the
 * GameSetup it was started from, whose `mages` have the same order.
 */
export interface Battle {
  readonly graveholdLife: number;
  /** Null for a nemesis without a life total, which is beaten another way. */
  readonly nemesisLife: number | null;
  readonly mages: readonly MageState[];
  readonly turnOrder: TurnOrder;
}

export type LifeTarget =
  | { readonly kind: 'gravehold' }
  | { readonly kind: 'nemesis' }
  | { readonly kind: 'mage'; readonly seat: number };

/**
 * The most common starting breaches: only the first is open. The catalogue does not have the
 * starting breaches of each mage yet.
 */
const STARTING_BREACHES: readonly Breach[] = [true, false, false, false].map((opened) => ({
  opened,
  quarterTurns: 0,
}));

/** The first moment of a game: full life, no charge, and a shuffled turn order deck. */
export const startBattle = (setup: GameSetup, random: RandomSource): Battle => ({
  graveholdLife: GRAVEHOLD_LIFE,
  nemesisLife: setup.nemesis.health ?? null,
  mages: setup.mages.map(() => ({ life: MAGE_LIFE, charges: 0, breaches: STARTING_BREACHES })),
  turnOrder: createTurnOrder(setup.choices.playerCount, random),
});

export const drawBattleTurn = (battle: Battle, random: RandomSource): Battle => ({
  ...battle,
  turnOrder: drawTurn(battle.turnOrder, random),
});

const changed = (life: number, change: number, max: number): number =>
  Math.min(max, Math.max(0, life + change));

/** Adds or removes life. Never below 0; players and Gravehold never exceed their starting life. */
export function changeLife(battle: Battle, target: LifeTarget, change: number): Battle {
  switch (target.kind) {
    case 'gravehold':
      return { ...battle, graveholdLife: changed(battle.graveholdLife, change, GRAVEHOLD_LIFE) };
    case 'nemesis':
      return battle.nemesisLife === null
        ? battle
        : { ...battle, nemesisLife: changed(battle.nemesisLife, change, Infinity) };
    case 'mage':
      return {
        ...battle,
        mages: battle.mages.map((mage, seat) =>
          seat === target.seat ? { ...mage, life: changed(mage.life, change, MAGE_LIFE) } : mage,
        ),
      };
  }
}
