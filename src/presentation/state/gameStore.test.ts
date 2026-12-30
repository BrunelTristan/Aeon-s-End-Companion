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
  localStorage.setItem('aec-game', JSON.stringify({ state, version }));
  await useGameStore.persist.rehydrate();
}

describe('gameStore after a reload', () => {
  beforeEach(() => useGameStore.setState(INITIAL_GAME));

  it('gives back the game with its nemesis cards', async () => {
    const game = startedGame();
    await reload(game, 20);
    useGameStore.getState().restore(catalog);
    expect(useGameStore.getState().battle).toEqual(game.battle);
  });

  it('can still undo the actions made before the reload', async () => {
    const game = startedGame();
    const pastActions = [{ action: { kind: 'drawTurn' }, before: game.battle }];
    await reload({ ...game, pastActions }, 20);
    useGameStore.getState().restore(catalog);
    expect(useGameStore.getState().pastActions).toEqual(pastActions);
  });

  it('gives back a game kept before the app could undo', async () => {
    await reload(startedGame(), 20);
    useGameStore.getState().restore(catalog);
    expect(useGameStore.getState().battle).not.toBeNull();
    expect(useGameStore.getState().pastActions).toEqual([]);
  });

  it('forgets a game kept by another version of the app', async () => {
    await reload(startedGame(), 16);
    expect(useGameStore.getState()).toMatchObject(INITIAL_GAME);
    const kept: unknown = JSON.parse(localStorage.getItem('aec-game') ?? '');
    expect(kept).toEqual({ state: { saved: null, battle: null, pastActions: [] }, version: 20 });
  });

  it('forgets a game whose nemesis cards left the catalogue, but keeps the drawn game', async () => {
    const game = startedGame();
    await reload(
      { ...game, pastActions: [{ action: { kind: 'drawTurn' }, before: game.battle }] },
      20,
    );
    useGameStore.getState().restore(testCatalog({ nemesisCards: [] }));
    expect(useGameStore.getState().battle).toBeNull();
    expect(useGameStore.getState().pastActions).toEqual([]);
    expect(useGameStore.getState().setup).not.toBeNull();
  });
});

describe('gameStore when the cards of the players change', () => {
  it('forgets a game with a card that left the catalogue', async () => {
    useGameStore.setState(INITIAL_GAME);
    await reload(startedGame(), 20);
    useGameStore.getState().restore(testCatalog({ starterCards: [] }));
    expect(useGameStore.getState().battle).toBeNull();
    expect(useGameStore.getState().setup).not.toBeNull();
  });
});

describe('gameStore when the language changes', () => {
  it('shows the drawn game with the new texts, and keeps the game being played', () => {
    const { battle, saved } = startedGame();
    useGameStore.setState({ ...INITIAL_GAME, saved, battle });
    useGameStore.getState().restore(catalog);
    const { cards } = catalog;
    useGameStore.getState().translate({
      ...catalog,
      cards: cards.map((card) => ({ ...card, name: { ...card.name, de: `${card.id} (de)` } })),
    });

    const { setup, battle: kept } = useGameStore.getState();
    expect(setup?.market).toHaveLength(9);
    for (const { card } of setup?.market ?? []) expect(card.name.de).toBe(`${card.id} (de)`);
    expect(kept).toBe(battle);
  });
});
