import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { Collection } from '@domain/collection/Collection';
import type { NemesisCardTier } from '@domain/catalog/NemesisCard';
import { nemesis, nemesisCard, testCatalog } from '../../test/catalogFixtures';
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

  it('builds the nemesis deck from its own cards and the owned basic cards', async () => {
    const basics = [1, 2, 3].flatMap((tier) =>
      Array.from({ length: 9 }, (_, n) =>
        nemesisCard(`basic-${String(tier)}-${String(n)}`, { tier: tier as NemesisCardTier }),
      ),
    );
    const { dependencies } = createTestDependencies({
      collection: Collection.of(['aeons-end']),
      catalog: testCatalog({
        nemeses: [nemesis('rageborne', 3)],
        nemesisCards: [
          ...basics,
          nemesisCard('not-owned', { expansionId: 'the-void' }),
          nemesisCard('cleave', { nemesisId: 'rageborne' }),
          nemesisCard('other', { nemesisId: 'crooked-mask' }),
        ],
      }),
    });
    const setup = await dependencies.drawGameSetup.execute(DEFAULT_SETUP_CHOICES);
    if (!setup.ok) throw new Error('Draw failed');
    const decks = await dependencies.buildNemesisDecks.execute(setup.value);
    if (!decks.ok) throw new Error('No deck');
    const ids = decks.value.flatMap(({ cards }) => cards.map(({ id }) => id));
    expect(ids).toHaveLength(3 + 5 + 7 + 1);
    expect(ids).toContain('cleave');
    expect(ids).not.toContain('other');
    expect(ids).not.toContain('not-owned');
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
