import { BREACH_POSITIONS, type Mage, type StartingBreach } from '@domain/catalog/Mage';

export interface Breach {
  readonly opened: boolean;
  /** In aether, one per position. The last ones when it starts further than the first position. */
  readonly openCosts: readonly number[];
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

/** The damage that opened breaches I to IV usually add to a spell. */
const USUAL_CAST_DAMAGES = [0, 0, 1, 1] as const;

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
  return {
    opened,
    openCosts,
    quarterTurns: BREACH_POSITIONS.indexOf(position),
    focusesThisTurn: 0,
    destroyed: false,
  };
}

const isClosed = ({ opened, destroyed }: Breach): boolean => !opened && !destroyed;

/**
 * The damage that the breach adds to a spell cast from it, once opened.
 *
 * @param index 0 for breach I
 */
export const castDamage = (
  { castDamages = USUAL_CAST_DAMAGES }: Pick<Mage, 'castDamages'>,
  { opened, destroyed }: Breach,
  index: number,
): number => (opened && !destroyed ? (castDamages[index] ?? 0) : 0);

/**
 * The damage that its breaches add to a spell: each one that is open gives its own.
 *
 * @param on the breaches that hold the spell, 0 for breach I
 */
export const spellDamage = (
  mage: Pick<Mage, 'castDamages'>,
  breaches: readonly (Breach | null)[],
  on: readonly number[],
): number =>
  on.reduce((total, index) => {
    const breach = breaches[index];
    return total + (breach ? castDamage(mage, breach, index) : 0);
  }, 0);

/** Whether spells can be on this breach: the mage has it, and it is not destroyed. */
export const canHoldSpells = (breach: Breach | null | undefined): boolean =>
  breach?.destroyed === false;

/** The breaches that one spell can touch together. Those around a destroyed one are not adjacent. */
export const adjacentBreaches = (
  breaches: readonly (Breach | null)[],
): readonly (readonly [number, number])[] =>
  breaches.flatMap((breach, index) =>
    canHoldSpells(breach) && canHoldSpells(breaches[index + 1])
      ? [[index, index + 1] as const]
      : [],
  );

/** Focusing it costs as much as opening it, and opens it. */
export const isInLastPosition = ({ quarterTurns }: Breach): boolean =>
  quarterTurns >= LAST_POSITION;

/** A spell can be prepped to it until the end of the turn, although it is closed. */
export const isFocusedThisTurn = (breach: Breach): boolean =>
  isClosed(breach) && breach.focusesThisTurn > 0;

/** What a closed breach costs now, or null when there is nothing to pay. */
export function breachCosts(breach: Breach): BreachCosts | null {
  const { openCosts, quarterTurns } = breach;
  // Counted from the end: the costs may only start at the starting position.
  const open = openCosts.at(quarterTurns - BREACH_POSITIONS.length);
  // Focusing costs the same in every position: as much as opening from the last one.
  const focus = openCosts.at(-1);
  return isClosed(breach) && open !== undefined && focus !== undefined ? { focus, open } : null;
}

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
  destroy: (breach) => ({ ...breach, destroyed: true }),
} satisfies Record<string, (breach: Breach) => Breach>;

export type BreachAction = keyof typeof ACTIONS;

export const changeBreach = (breach: Breach, action: BreachAction): Breach =>
  ACTIONS[action](breach);

/** The focuses made so far no longer count as made this turn. */
export const endBreachTurn = (breach: Breach): Breach =>
  breach.focusesThisTurn === 0 ? breach : { ...breach, focusesThisTurn: 0 };
