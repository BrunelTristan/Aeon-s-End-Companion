import { beforeEach, describe, expect, it } from 'vitest';
import { startBattle } from '@domain/battle/Battle';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { saveGameSetup } from '@domain/setup/SavedGameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { constantRandom, nemesisCard, testCatalog } from '../../test/catalogFixtures';
import { INITIAL_GAME, useGameStore } from './gameStore';

const random = constantRandom(0.5);
const catalog = testCatalog({ nemesisCards: [nemesisCard('skewer')] });

function startedGame() {
  const drawn = drawGameSetup(catalog, DEFAULT_SETUP_CHOICES, random);
  if (!drawn.ok) throw new Error('Draw failed');
  const battle = startBattle(drawn.value, random, catalog.nemesisCards);
  return { saved: saveGameSetup(drawn.value), battle };
}

async function reload(state: unknown, version: number) {
  sessionStorage.setItem('aec-game', JSON.stringify({ state, version }));
  await useGameStore.persist.rehydrate();
}

describe('gameStore after a reload', () => {
  beforeEach(() => useGameStore.setState(INITIAL_GAME));

  it('gives back the game with its nemesis cards', async () => {
    const game = startedGame();
    await reload(game, 15);
    useGameStore.getState().restore(catalog);
    expect(useGameStore.getState().battle).toEqual(game.battle);
  });

  it('forgets a game kept by another version of the app', async () => {
    await reload(startedGame(), 14);
    expect(useGameStore.getState()).toMatchObject(INITIAL_GAME);
    const kept: unknown = JSON.parse(sessionStorage.getItem('aec-game') ?? '');
    expect(kept).toEqual({ state: { saved: null, battle: null }, version: 15 });
  });

  it('forgets a game whose nemesis cards left the catalogue, but keeps the drawn game', async () => {
    await reload(startedGame(), 15);
    useGameStore.getState().restore(testCatalog({ nemesisCards: [] }));
    expect(useGameStore.getState().battle).toBeNull();
    expect(useGameStore.getState().setup).not.toBeNull();
  });
});
