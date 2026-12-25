import type { Battle, LifeTarget, MageState } from '@domain/battle/Battle';
import type { Mage } from '@domain/catalog/Mage';
import type { GameSetup } from '@domain/setup/GameSetup';
import type { TurnOrderCard } from '@domain/turn-order/TurnOrder';
import { format } from '@presentation/i18n/format';
import type { Messages } from '@presentation/i18n/en';

/** What both versions of the table (phone and wide screen) need. */
export interface TableProps {
  setup: GameSetup;
  battle: Battle;
  onDrawTurn: () => void;
  onChangeLife: (target: LifeTarget, change: number) => void;
  onQuit: () => void;
}

export interface SeatedMage {
  seat: number;
  mage: Mage;
  state: MageState;
}

/** The mages with what changed since the game started, in seat order. */
export const seatedMages = (setup: GameSetup, battle: Battle): SeatedMage[] =>
  setup.mages.flatMap((mage, seat) => {
    const state = battle.mages[seat];
    return state ? [{ seat, mage, state }] : [];
  });

/** Says whose turn it is; null means that the first turn is not drawn yet. */
export function turnMessage(turn: TurnOrderCard | null, t: Messages): string {
  switch (turn?.kind) {
    case undefined:
      return t.play.firstTurn;
    case 'player':
      return format(t.play.playerTurn, { n: turn.seat + 1 });
    case 'nemesis':
      return t.play.nemesisTurn;
    case 'wild':
      return t.play.wildTurn;
  }
}
