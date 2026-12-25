import { describe, expect, it } from 'vitest';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES, withPlayerCount } from '@domain/setup/SetupChoices';
import { constantRandom, lifelessNemesis, testCatalog } from '../../test/catalogFixtures';
import { changeLife, drawBattleTurn, startBattle } from './Battle';

const random = constantRandom(0.5);

function battleFor(playerCount: 1 | 2 | 3 | 4) {
  const drawn = drawGameSetup(
    testCatalog(),
    withPlayerCount(DEFAULT_SETUP_CHOICES, playerCount),
    random,
  );
  if (!drawn.ok) throw new Error('Draw failed');
  return startBattle(drawn.value, random);
}

describe('Battle', () => {
  it('starts with the official life totals and no charge', () => {
    const battle = battleFor(3);
    expect(battle.graveholdLife).toBe(30);
    expect(battle.nemesisLife).toBe(70);
    expect(battle.mages.map(({ life, charges }) => [life, charges])).toEqual([
      [10, 0],
      [10, 0],
      [10, 0],
    ]);
    expect(battle.mages[0]?.breaches.map(({ opened }) => opened)).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(battle.turnOrder.deck).toHaveLength(6);
  });

  it('draws the next turn and changes nothing else', () => {
    const battle = battleFor(2);
    const next = drawBattleTurn(battle, random);
    expect(next.turnOrder.drawn).toEqual([battle.turnOrder.deck[0]]);
    expect({ ...next, turnOrder: battle.turnOrder }).toEqual(battle);
  });

  it('changes the life of one target only', () => {
    const battle = battleFor(2);
    expect(changeLife(battle, { kind: 'gravehold' }, -1)).toEqual({ ...battle, graveholdLife: 29 });
    expect(changeLife(battle, { kind: 'nemesis' }, -5)).toEqual({ ...battle, nemesisLife: 65 });
    const hurt = changeLife(battle, { kind: 'mage', seat: 1 }, -3);
    expect(hurt.mages.map(({ life }) => life)).toEqual([10, 7]);
  });

  it('has no nemesis life to change when the nemesis is beaten another way', () => {
    const drawn = drawGameSetup(
      testCatalog({ nemeses: [lifelessNemesis('the-coven', 5)] }),
      DEFAULT_SETUP_CHOICES,
      random,
    );
    if (!drawn.ok) throw new Error('Draw failed');
    const battle = startBattle(drawn.value, random);
    expect(battle.nemesisLife).toBeNull();
    expect(changeLife(battle, { kind: 'nemesis' }, -1)).toEqual(battle);
  });

  it('never goes below 0', () => {
    const battle = battleFor(1);
    expect(changeLife(battle, { kind: 'gravehold' }, -99).graveholdLife).toBe(0);
    expect(changeLife(battle, { kind: 'nemesis' }, -99).nemesisLife).toBe(0);
    expect(changeLife(battle, { kind: 'mage', seat: 0 }, -99).mages[0]?.life).toBe(0);
  });

  it('keeps players and Gravehold at their starting life at most, but not the nemesis', () => {
    const battle = battleFor(1);
    expect(changeLife(battle, { kind: 'gravehold' }, 1).graveholdLife).toBe(30);
    expect(changeLife(battle, { kind: 'mage', seat: 0 }, 1).mages[0]?.life).toBe(10);
    expect(changeLife(battle, { kind: 'nemesis' }, 1).nemesisLife).toBe(71);
  });
});
