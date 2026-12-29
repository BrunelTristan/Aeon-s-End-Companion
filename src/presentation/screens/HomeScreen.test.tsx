import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useGameStore } from '@presentation/state/gameStore';
import { renderApp } from '../../test/renderApp';

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));

/** Opens the main page with a game drawn, and started or not. */
const withGame = async ({ started }: { started: boolean }) => {
  renderApp({ at: 'prepare' });
  await click('Draw the game');
  if (started) await click('Start the game');
  await screen.findByRole('heading', { name: started ? 'Game in progress' : 'Your game' });
  await click('Menu');
  await click('Home');
  await screen.findByRole('button', { name: /^Continue/ });
};

describe('HomeScreen', () => {
  it('shows Continue disabled when there is no game, and starts one without a warning', async () => {
    renderApp();
    expect(await screen.findByRole('button', { name: /^Continue/ })).toBeDisabled();
    expect(screen.getByText('No game in progress')).toBeInTheDocument();
    await click('New game');
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('names the game in progress and goes on with it', async () => {
    await withGame({ started: true });
    const nemesis = useGameStore.getState().setup?.nemesis.name.en ?? '';
    await click(`Continue ${nemesis} · 2 players`);
    expect(await screen.findByRole('heading', { name: 'Game in progress' })).toBeInTheDocument();
  });

  it('goes back to a drawn game that is not started, which New game replaces freely', async () => {
    await withGame({ started: false });
    await click(/^Continue/);
    expect(await screen.findByRole('heading', { name: 'Your game' })).toBeInTheDocument();
    act(() => window.history.back());
    await click('New game');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('warns before a new game while one is in progress, and can keep it', async () => {
    await withGame({ started: true });
    await click('New game');
    expect(screen.getByRole('dialog', { name: 'Start a new game?' })).toBeInTheDocument();
    await click('Keep my game');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Continue/ })).toBeEnabled();
  });

  it('keeps the game in progress until the new one is drawn', async () => {
    await withGame({ started: true });
    await click('New game');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'New game' }),
    );
    await screen.findByRole('heading', { name: 'New game' });
    expect(useGameStore.getState().battle).not.toBeNull();
    await click('Draw the game');
    await screen.findByRole('heading', { name: 'Your game' });
    expect(useGameStore.getState().battle).toBeNull();
  });

  it.each(['Settings', 'Help', 'About'])('opens %s, which closes back to it', async (name) => {
    renderApp();
    await click(name);
    expect(await screen.findByRole('heading', { name, level: 1 })).toBeInTheDocument();
    await click('Close');
    expect(await screen.findByRole('button', { name: 'New game' })).toBeInTheDocument();
  });
});

describe('the menu', () => {
  const isOpen = () => screen.queryByRole('navigation', { name: 'Menu' }) !== null;

  it('shows Home, Settings, Help and About', async () => {
    renderApp({ at: 'prepare' });
    await click('Menu');
    const items = within(screen.getByRole('navigation', { name: 'Menu' })).getAllByRole('button');
    expect(items.map((item) => item.textContent)).toEqual(['Home', 'Settings', 'Help', 'About']);
  });

  it('closes with its button, Escape, a tap elsewhere or the back button', async () => {
    renderApp({ at: 'prepare' });
    await click('Menu');
    await click('Menu');
    expect(isOpen()).toBe(false);

    await click('Menu');
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();

    await click('Menu');
    await userEvent.click(screen.getByRole('heading', { name: 'New game' }));
    expect(isOpen()).toBe(false);

    await click('Menu');
    await waitFor(() => expect(window.history.state).toHaveProperty('overlay'));
    act(() => window.history.back());
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(screen.getByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('leaves no extra back step when it opens a screen', async () => {
    renderApp({ at: 'prepare' });
    await click('Menu');
    await click('Help');
    await click('Close');
    await screen.findByRole('heading', { name: 'New game' });
    expect(isOpen()).toBe(false);
    act(() => window.history.back());
    expect(await screen.findByRole('button', { name: /^Continue/ })).toBeInTheDocument();
  });
});
