import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startBattle, type Battle } from '@domain/battle/Battle';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { INITIAL_GAME, useGameStore } from '@presentation/state/gameStore';
import { constantRandom, testCatalog } from '../test/catalogFixtures';
import { renderApp } from '../test/renderApp';

describe('App', () => {
  it('opens the main page on first launch, in the language of the player', async () => {
    renderApp({ collection: null, locale: 'fr' });
    expect(await screen.findByRole('button', { name: 'Nouvelle partie' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Réglages' })).toBeInTheDocument();
  });

  it('explains that a new game needs boxes, until some are chosen in Settings', async () => {
    const { ports } = renderApp({ collection: null });
    await userEvent.click(await screen.findByRole('button', { name: 'New game' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your collection is empty. Choose your boxes in Settings.',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Wave 1: all boxes' }));
    expect(ports.collections.collection?.expansionIds).toEqual([
      'aeons-end',
      'the-depths',
      'the-nameless',
    ]);

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    const draw = await screen.findByRole('button', { name: 'Draw the game' });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await userEvent.click(draw);
    expect(await screen.findByRole('heading', { name: 'Your game' })).toBeInTheDocument();
  });

  it('draws a game in one tap with the default choices', async () => {
    renderApp({ at: 'prepare' });
    await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));

    expect(await screen.findByRole('heading', { name: 'Your game' })).toBeInTheDocument();
    const market = screen.getByRole('heading', { name: 'Market' }).closest('section');
    expect(within(market as HTMLElement).getAllByRole('listitem')).toHaveLength(9);
    expect(screen.getByText('Player 1')).toBeInTheDocument();
    expect(screen.getByText('Player 2')).toBeInTheDocument();
    expect(screen.queryByText('Player 3')).not.toBeInTheDocument();
  });

  it('goes back to the choices from the drawn game', async () => {
    renderApp({ at: 'prepare' });
    await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Back to choices' }));
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('switches the interface to French in Settings', async () => {
    renderApp({ at: 'prepare' });
    await userEvent.click(await screen.findByRole('button', { name: 'Menu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('combobox', { name: 'Language' }));
    await userEvent.click(screen.getByRole('option', { name: 'Français' }));

    expect(await screen.findByRole('heading', { name: 'Réglages' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('fr');
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(await screen.findByRole('heading', { name: 'Nouvelle partie' })).toBeInTheDocument();
  });

  it.each([
    ['Deutsch', 'de', 'Einstellungen', 'Schließen', 'Neue Partie'],
    ['Polski', 'pl', 'Ustawienia', 'Zamknij', 'Nowa gra'],
    ['日本語', 'ja', '設定', '閉じる', '新しいゲーム'],
  ])('switches the interface to %s in Settings', async (name, lang, settings, close, newGame) => {
    renderApp({ at: 'prepare' });
    await userEvent.click(await screen.findByRole('button', { name: 'Menu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('combobox', { name: 'Language' }));
    await userEvent.click(screen.getByRole('option', { name }));

    expect(await screen.findByRole('heading', { name: settings })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe(lang);
    await userEvent.click(screen.getByRole('button', { name: close }));
    expect(await screen.findByRole('heading', { name: newGame })).toBeInTheDocument();
  });

  it('starts in the language kept on the device, without a moment of English', async () => {
    const catalog = testCatalog();
    const readIn = vi.fn(() => Promise.resolve(catalog));
    renderApp({ locale: 'de', catalogReader: { read: () => Promise.resolve(catalog), readIn } });

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(await screen.findByRole('button', { name: 'Neue Partie' })).toBeInTheDocument();
    expect(readIn.mock.calls).toEqual([['de']]);
  });

  it('translates the drawn game and the banned cards when the language changes', async () => {
    let catalog = testCatalog();
    const inGerman = (card: SupplyCard) => ({
      ...card,
      name: { ...card.name, de: `${card.id}-de` },
    });
    const { ports } = renderApp({
      at: 'prepare',
      catalogReader: {
        read: () => Promise.resolve(catalog),
        readIn: (language) => {
          if (language === 'de') catalog = { ...catalog, cards: catalog.cards.map(inGerman) };
          return Promise.resolve(catalog);
        },
      },
    });
    ports.bannedCards.cardIds = new Set(['gem-2-1']);
    await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
    await screen.findByRole('heading', { name: 'Your game' });
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(await screen.findByText('gem-2-1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: 'Language' }));
    await userEvent.click(screen.getByRole('option', { name: 'Deutsch' }));

    expect(await screen.findByText('gem-2-1-de')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Schließen' }));
    expect(await screen.findAllByText(/-de$/)).toHaveLength(9);
  });

  it('returns to the drawn game from Settings', async () => {
    renderApp({ at: 'prepare' });
    await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
    await screen.findByRole('heading', { name: 'Your game' });
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }));
    expect(await screen.findByRole('heading', { name: 'Your game' })).toBeInTheDocument();
  });

  it('shows a game drawn before a reload with the current card texts', async () => {
    const catalog = testCatalog();
    const drawn = drawGameSetup(catalog, DEFAULT_SETUP_CHOICES, constantRandom(0.5));
    if (!drawn.ok) throw new Error('Draw failed');
    const first = drawn.value.market[0];
    if (!first) throw new Error('Empty market');
    // The card texts of the time, which the catalogue has changed since.
    const stale = {
      ...drawn.value,
      market: drawn.value.market.map((pile) => ({
        ...pile,
        card: { ...pile.card, text: { en: 'Gain 2 aether.' } },
      })),
    };
    useGameStore.getState().setSetup(stale);
    const beforeReload = localStorage.getItem('aec-game') ?? '';
    useGameStore.setState(INITIAL_GAME);
    localStorage.setItem('aec-game', beforeReload);
    await useGameStore.persist.rehydrate();
    window.history.replaceState(null, '', '/#/game');

    renderApp({ catalog });
    await screen.findByRole('heading', { name: 'Your game' });
    const market = screen.getByRole('heading', { name: 'Market' }).closest('section');
    const [firstTile] = within(market as HTMLElement).getAllByRole('button');
    await userEvent.click(firstTile as HTMLElement);

    const sheet = await screen.findByRole('dialog');
    expect(sheet).toHaveTextContent(`${first.card.id} text`);
    expect(sheet).not.toHaveTextContent('Gain 2 aether.');
    const kept = localStorage.getItem('aec-game') ?? '';
    expect(kept).toContain(first.card.id);
    expect(kept).not.toContain('Gain 2 aether.');
  });

  describe('when a screen cannot be displayed', () => {
    beforeEach(() => {
      // React writes the errors that a boundary catches in the console.
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });
    afterEach(() => vi.restoreAllMocks());

    /** A game kept on the device, with one part missing. */
    const openDamagedGame = () => {
      const catalog = testCatalog();
      const drawn = drawGameSetup(catalog, DEFAULT_SETUP_CHOICES, constantRandom(0.5));
      if (!drawn.ok) throw new Error('Draw failed');
      const battle = { ...startBattle(drawn.value, constantRandom(0.5)), turnOrder: undefined };
      useGameStore.setState({ setup: drawn.value, battle: battle as unknown as Battle });
      window.history.replaceState(null, '', '/#/play');
      renderApp({ catalog });
    };

    it('explains it instead of an empty page, and keeps the game until the players forget it', async () => {
      openDamagedGame();
      expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
      expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();
      expect(useGameStore.getState().battle).not.toBeNull();

      await userEvent.click(screen.getByRole('button', { name: 'Forget this game' }));
      expect(await screen.findByRole('button', { name: /^Continue/ })).toBeDisabled();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(localStorage.getItem('aec-game')).toContain('"battle":null');
      await userEvent.click(screen.getByRole('button', { name: 'New game' }));
      expect(await screen.findByRole('button', { name: 'Draw the game' })).toBeInTheDocument();
    });
  });

  it('shows an error when the catalogue cannot be loaded', async () => {
    const offline = () => Promise.reject(new Error('offline'));
    renderApp({ catalogReader: { read: offline, readIn: offline } });
    expect(await screen.findByRole('alert')).toHaveTextContent('The card data could not be loaded');
  });
});
