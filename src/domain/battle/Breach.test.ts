import { describe, expect, it } from 'vitest';
import {
  breachCosts,
  canTurnBack,
  changeBreach,
  endBreachTurn,
  isFocusedThisTurn,
  isInLastPosition,
  STARTING_BREACHES,
  type Breach,
  type BreachAction,
} from './Breach';

const [first, second] = STARTING_BREACHES;
if (!first || !second) throw new Error('Missing breaches');

const after = (breach: Breach, ...actions: BreachAction[]) => actions.reduce(changeBreach, breach);

describe('Breach', () => {
  it('turns by a quarter at each focus, and opens at the fourth', () => {
    expect(after(second, 'focus')).toMatchObject({ quarterTurns: 1, opened: false });
    const last = after(second, 'focus', 'focus', 'focus');
    expect(last).toMatchObject({ quarterTurns: 3, opened: false });
    expect(isInLastPosition(last)).toBe(true);
    expect(after(last, 'focus').opened).toBe(true);
  });

  it('opens from any position', () => {
    expect(after(second, 'open').opened).toBe(true);
    expect(after(second, 'focus', 'open').opened).toBe(true);
  });

  it('costs less to open after each focus, until it costs as much as a focus', () => {
    const costs = (index: number) =>
      [0, 1, 2, 3].map((quarterTurns) => breachCosts({ ...second, quarterTurns }, index));
    expect(costs(1).map((cost) => cost?.open)).toEqual([5, 4, 3, 2]);
    expect(costs(2).map((cost) => cost?.open)).toEqual([9, 7, 5, 3]);
    expect(costs(3).map((cost) => cost?.open)).toEqual([13, 10, 7, 4]);
    expect([1, 2, 3].map((index) => costs(index)[0]?.focus)).toEqual([2, 3, 4]);
  });

  it('costs nothing once opened or destroyed', () => {
    expect(breachCosts(first, 0)).toBeNull();
    expect(breachCosts(after(second, 'open'), 1)).toBeNull();
    expect(breachCosts(after(second, 'destroy'), 1)).toBeNull();
  });

  it('is focused this turn while closed, until the turn ends', () => {
    expect(isFocusedThisTurn(second)).toBe(false);
    const focused = after(second, 'focus');
    expect(isFocusedThisTurn(focused)).toBe(true);
    expect(isFocusedThisTurn(after(focused, 'open'))).toBe(false);
    expect(isFocusedThisTurn(after(focused, 'destroy'))).toBe(false);
    expect(isFocusedThisTurn(endBreachTurn(focused))).toBe(false);
    expect(endBreachTurn(focused).quarterTurns).toBe(1);
  });

  it('turns back an opening to the position it was opened from', () => {
    expect(after(second, 'focus', 'open', 'turnBack')).toEqual(after(second, 'focus'));
    const last = after(second, 'focus', 'focus', 'focus');
    expect(after(last, 'focus', 'turnBack')).toEqual(last);
  });

  it('turns back a focus, which then no longer counts for the turn', () => {
    expect(after(second, 'focus', 'turnBack')).toEqual(second);
    expect(isFocusedThisTurn(after(second, 'focus', 'focus', 'turnBack'))).toBe(true);
    const old = endBreachTurn(after(second, 'focus', 'focus'));
    expect(isFocusedThisTurn(after(old, 'turnBack'))).toBe(false);
  });

  it('cannot turn back further than its start', () => {
    expect([first, second].map(canTurnBack)).toEqual([false, false]);
    expect(after(first, 'turnBack')).toEqual(first);
    expect(after(second, 'turnBack')).toEqual(second);
  });

  it('does not focus an opened breach', () => {
    expect(after(first, 'focus')).toEqual(first);
  });

  it('allows nothing on a destroyed breach but restoring it as it was', () => {
    const focused = after(second, 'focus');
    const destroyed = after(focused, 'destroy');
    expect(after(destroyed, 'focus', 'open', 'turnBack')).toEqual(destroyed);
    expect(after(destroyed, 'restore')).toEqual(focused);
  });
});
