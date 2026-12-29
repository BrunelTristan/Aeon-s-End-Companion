import { BREACH_POSITIONS, type StartingBreach } from '@domain/catalog/Mage';

export interface Breach {
  readonly opened: boolean;
  /** Open since the start of the game, so it has no closed position to go back to. */
  readonly startedOpen: boolean;
  /** In aether, one per position. The last ones when it starts further than the first position. */
  readonly openCosts: readonly number[];
  /** Its position at the start of the game. It cannot go back further. */
  readonly startingTurns: number;
  /** Its position: 0 for the first one, and each focus turns it by a quarter. Kept once opened. */
  readonly quarterTurns: number;
  /** How many of those focuses happened since the current turn was drawn. */
  readonly focusesThisTurn: number;
  /** Kept in place: the breaches around it do not become adjacent. */
  readonly destroyed: boolean;
}

/** In aether. */
export interface BreachCosts {
  readonly focus: number;
  readonly open: number;
}

/** The position from which one more focus opens the breach. */
const LAST_POSITION = BREACH_POSITIONS.length - 1;

/** The usual costs to open breaches I to IV, one per position. Breach I has none: it starts open. */
const STANDARD_OPEN_COSTS: readonly (readonly number[])[] = [
  [],
  [5, 4, 3, 2],
  [9, 7, 5, 3],
  [13, 10, 7, 4],
];

/**
 * A breach when the game starts, or null when the mage does not have it.
 *
 * @param index 0 for breach I
 */
export function startBreach(start: StartingBreach, index: number): Breach | null {
  if (start === 'none') return null;
  const opened = start === 'open';
  const { position, openCosts } =
    typeof start === 'object'
      ? start
      : { position: opened ? 'right' : start, openCosts: STANDARD_OPEN_COSTS[index] ?? [] };
  const quarterTurns = BREACH_POSITIONS.indexOf(position);
  return {
    opened,
    startedOpen: opened,
    openCosts,
    startingTurns: quarterTurns,
    quarterTurns,
    focusesThisTurn: 0,
    destroyed: false,
  };
}

const isClosed = ({ opened, destroyed }: Breach): boolean => !opened && !destroyed;

/** Focusing it costs as much as opening it, and opens it. */
export const isInLastPosition = ({ quarterTurns }: Breach): boolean =>
  quarterTurns >= LAST_POSITION;

/** A spell can be prepped to it until the end of the turn, although it is closed. */
export const isFocusedThisTurn = (breach: Breach): boolean =>
  isClosed(breach) && breach.focusesThisTurn > 0;

export const canTurnBack = (breach: Breach): boolean =>
  !breach.destroyed &&
  (breach.opened ? !breach.startedOpen : breach.quarterTurns > breach.startingTurns);

/** What a closed breach costs now, or null when there is nothing to pay. */
export function breachCosts(breach: Breach): BreachCosts | null {
  const { openCosts, quarterTurns } = breach;
  // Counted from the end: the costs may only start at the starting position.
  const open = openCosts.at(quarterTurns - BREACH_POSITIONS.length);
  // Focusing costs the same in every position: as much as opening from the last one.
  const focus = openCosts.at(-1);
  return isClosed(breach) && open !== undefined && focus !== undefined ? { focus, open } : null;
}

const turnedBack = (breach: Breach): Breach =>
  breach.opened
    ? { ...breach, opened: false }
    : {
        ...breach,
        quarterTurns: breach.quarterTurns - 1,
        focusesThisTurn: Math.max(0, breach.focusesThisTurn - 1),
      };

const focused = (breach: Breach): Breach =>
  isInLastPosition(breach)
    ? { ...breach, opened: true }
    : {
        ...breach,
        quarterTurns: breach.quarterTurns + 1,
        focusesThisTurn: breach.focusesThisTurn + 1,
      };

/** Each one changes nothing when the breach does not allow it. */
const ACTIONS = {
  focus: (breach) => (isClosed(breach) ? focused(breach) : breach),
  open: (breach) => (isClosed(breach) ? { ...breach, opened: true } : breach),
  /** Undoes the last opening or focus. */
  turnBack: (breach) => (canTurnBack(breach) ? turnedBack(breach) : breach),
  destroy: (breach) => ({ ...breach, destroyed: true }),
  /** Undoes a destruction: the breach comes back as it was. */
  restore: (breach) => ({ ...breach, destroyed: false }),
} satisfies Record<string, (breach: Breach) => Breach>;

export type BreachAction = keyof typeof ACTIONS;

export const changeBreach = (breach: Breach, action: BreachAction): Breach =>
  ACTIONS[action](breach);

/** The focuses made so far no longer count as made this turn. */
export const endBreachTurn = (breach: Breach): Breach =>
  breach.focusesThisTurn === 0 ? breach : { ...breach, focusesThisTurn: 0 };
