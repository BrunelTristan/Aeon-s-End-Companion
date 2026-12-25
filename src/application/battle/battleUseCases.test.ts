import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { Collection } from '@domain/collection/Collection';
import { createTestDependencies } from '../../test/testDependencies';

async function startedGame() {
  const { dependencies } = createTestDependencies({ collection: Collection.of(['aeons-end']) });
  const setup = await dependencies.drawGameSetup.execute(DEFAULT_SETUP_CHOICES);
  if (!setup.ok) throw new Error('Draw failed');
  return { dependencies, setup: setup.value, battle: dependencies.startGame.execute(setup.value) };
}

describe('battle use cases', () => {
  it('starts the drawn game', async () => {
    const { setup, battle } = await startedGame();
    expect(battle.nemesisLife).toBe(setup.nemesis.health);
    expect(battle.mages).toHaveLength(setup.mages.length);
  });

  it('draws a turn', async () => {
    const { dependencies, battle } = await startedGame();
    expect(dependencies.drawTurn.execute(battle).turnOrder.drawn).toHaveLength(1);
  });

  it('changes a life total', async () => {
    const { dependencies, battle } = await startedGame();
    expect(dependencies.changeLife.execute(battle, { kind: 'gravehold' }, -2).graveholdLife).toBe(
      28,
    );
  });
});
