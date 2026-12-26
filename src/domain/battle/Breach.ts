export interface Breach {
  readonly opened: boolean;
  /** Open since the start of the game, so it has no closed position to go back to. */
  readonly startedOpen: boolean;
  /** How many times it was focused; each focus turns it by a quarter. Kept once opened. */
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
const LAST_POSITION = 3;

/**
 * Costs of the standard breaches I to IV, with one opening cost per position. Breach I is always
 * open from the start. The catalogue does not have the special breaches of some mages yet.
 */
const STANDARD_COSTS: readonly ({ focus: number; open: readonly number[] } | null)[] = [
  null,
  { focus: 2, open: [5, 4, 3, 2] },
  { focus: 3, open: [9, 7, 5, 3] },
  { focus: 4, open: [13, 10, 7, 4] },
];

/**
 * The most common starting breaches: only the first is open. The catalogue does not have the
 * starting breaches of each mage yet.
 */
export const STARTING_BREACHES: readonly Breach[] = [true, false, false, false].map((opened) => ({
  opened,
  startedOpen: opened,
  quarterTurns: 0,
  focusesThisTurn: 0,
  destroyed: false,
}));

const isClosed = ({ opened, destroyed }: Breach): boolean => !opened && !destroyed;

/** Focusing it costs as much as opening it, and opens it. */
export const isInLastPosition = ({ quarterTurns }: Breach): boolean =>
  quarterTurns >= LAST_POSITION;

/** A spell can be prepped to it until the end of the turn, although it is closed. */
export const isFocusedThisTurn = (breach: Breach): boolean =>
  isClosed(breach) && breach.focusesThisTurn > 0;

export const canTurnBack = (breach: Breach): boolean =>
  !breach.destroyed && (breach.opened ? !breach.startedOpen : breach.quarterTurns > 0);

/**
 * What a closed breach costs now, or null when there is nothing to pay or the cost is not known.
 *
 * @param index 0 for breach I
 */
export function breachCosts(breach: Breach, index: number): BreachCosts | null {
  const costs = STANDARD_COSTS[index];
  const open = costs?.open[breach.quarterTurns];
  return isClosed(breach) && costs && open !== undefined ? { focus: costs.focus, open } : null;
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
