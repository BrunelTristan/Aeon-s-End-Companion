import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useGameStore } from '@presentation/state/gameStore';
import { lifelessNemesis, testCatalog } from '../../test/catalogFixtures';
import { renderApp } from '../../test/renderApp';
import { setWideScreen } from '../../test/wideScreen';

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));

const startGame = async ({ players = 2, wide = false, catalog = testCatalog() } = {}) => {
  setWideScreen(wide);
  const test = renderApp({ catalog });
  await screen.findByRole('button', { name: 'Draw the game' });
  await click(String(players));
  await click('Draw the game');
  await click('Start the game');
  await screen.findByRole('heading', { name: 'Game in progress' });
  return test;
};

const battle = () => {
  const current = useGameStore.getState().battle;
  if (!current) throw new Error('No game in progress');
  return current;
};
const gravehold = () => within(screen.getByRole('region', { name: 'Gravehold' }));
const mages = () => within(screen.getByRole('list', { name: 'Mages' }));
const status = () => screen.getByRole('status').textContent;

describe('PlayScreen', () => {
  it('starts with full life and nobody playing', async () => {
    await startGame({ players: 4 });
    expect(gravehold().getByText('30')).toBeInTheDocument();
    expect(mages().getAllByText('10 life')).toHaveLength(4);
    expect(
      within(screen.getByRole('list', { name: 'Market' })).getAllByRole('listitem'),
    ).toHaveLength(9);
    expect(status()).toBe('Draw a turn to start playing');
    expect(screen.getByRole('button', { name: 'Draw turn 6 cards left' })).toBeInTheDocument();
  });

  it('says who plays at each turn, then starts a new round', async () => {
    await startGame({ players: 3 });
    const messages: (string | null)[] = [];
    for (let left = 6; left > 0; left -= 1) {
      await click(left === 1 ? 'Draw turn 1 card left' : `Draw turn ${String(left)} cards left`);
      messages.push(status());
    }
    expect(messages.sort()).toEqual([
      'Player 1 is playing',
      'Player 2 is playing',
      'Player 3 is playing',
      'The nemesis is playing',
      'The nemesis is playing',
      'Wild card: choose who plays',
    ]);

    await click('Draw turn 0 cards left');
    expect(battle().turnOrder.drawn).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Draw turn 5 cards left' })).toBeInTheDocument();
  });

  it("changes Gravehold's life with the two halves of its tile", async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click('Remove 1 life from Gravehold');
    expect(gravehold().getByText('28')).toBeInTheDocument();
    await click('Add 1 life to Gravehold');
    expect(gravehold().getByText('29')).toBeInTheDocument();
  });

  it('shows that a life total cannot go over its maximum', async () => {
    await startGame({ wide: true });
    const add = (name: string) => screen.getByRole('button', { name: `Add 1 life to ${name}` });
    const [nemesis, mage] = screen
      .getAllByRole('button', { name: /^Add 1 life to/ })
      .map((button) => button);
    expect(add('Gravehold')).toHaveAttribute('aria-disabled', 'true');
    expect(mage).toHaveAttribute('aria-disabled', 'true');
    expect(nemesis).toHaveAttribute('aria-disabled', 'false');

    await userEvent.click(add('Gravehold'));
    expect(battle().graveholdLife).toBe(30);
    await click('Remove 1 life from Gravehold');
    expect(add('Gravehold')).toHaveAttribute('aria-disabled', 'false');
  });

  it('shows that a life total cannot go below 0', async () => {
    await startGame();
    act(() => useGameStore.getState().setBattle({ ...battle(), graveholdLife: 1 }));
    const remove = screen.getByRole('button', { name: 'Remove 1 life from Gravehold' });
    expect(remove).toHaveAttribute('aria-disabled', 'false');
    await userEvent.click(remove);
    expect(remove).toHaveAttribute('aria-disabled', 'true');
  });

  it("changes the nemesis' and the mages' life on a wide screen", async () => {
    await startGame({ wide: true });
    const { nemesisLife } = battle();
    const buttons = screen.getAllByRole('button', { name: /^Remove 1 life from/ });
    // In page order: the nemesis, the two mages, Gravehold.
    expect(buttons).toHaveLength(4);
    await userEvent.click(buttons[0] as HTMLElement);
    await userEvent.click(buttons[2] as HTMLElement);
    expect(battle().nemesisLife).toBe((nemesisLife ?? 0) - 1);
    expect(battle().mages.map(({ life }) => life)).toEqual([10, 9]);
    expect(mages().getByText('9')).toBeInTheDocument();
  });

  it.each([{ wide: false }, { wide: true }])(
    'says that a nemesis has no life total (wide screen: $wide)',
    async ({ wide }) => {
      const catalog = testCatalog({ nemeses: [lifelessNemesis('the-coven', 5)] });
      await startGame({ wide, catalog });
      const nemesis = within(screen.getByRole('region', { name: 'Nemesis' }));
      expect(nemesis.getByText('Special life')).toBeInTheDocument();
      expect(nemesis.queryByRole('button')).not.toBeInTheDocument();
    },
  );

  it('asks before quitting, and can go on playing', async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click('Quit the game');
    expect(screen.getByRole('dialog', { name: 'Quit the game?' })).toBeInTheDocument();
    await click('Keep playing');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(gravehold().getByText('29')).toBeInTheDocument();
  });

  it('quits to New game', async () => {
    await startGame();
    await click('Quit the game');
    await click('Quit');
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
    expect(useGameStore.getState().battle).toBeNull();
  });

  it('asks the same question on the back button, every time', async () => {
    await startGame();
    act(() => window.history.back());
    expect(await screen.findByRole('dialog', { name: 'Quit the game?' })).toBeInTheDocument();
    act(() => window.history.back());
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Game in progress' })).toBeInTheDocument();
    act(() => window.history.back());
    await screen.findByRole('dialog');
    await click('Quit');
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('keeps the game while visiting Settings', async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click('Settings');
    await click('Close');
    await screen.findByRole('heading', { name: 'Game in progress' });
    expect(gravehold().getByText('29')).toBeInTheDocument();
    act(() => window.history.back());
    expect(await screen.findByRole('dialog', { name: 'Quit the game?' })).toBeInTheDocument();
  });

  it('keeps the game in the session storage, for a reload', async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click(/^Draw turn/);
    const played = battle();
    const kept = sessionStorage.getItem('aec-game') ?? '';
    act(() => useGameStore.getState().setBattle(null));
    sessionStorage.setItem('aec-game', kept);
    await act(async () => {
      await useGameStore.persist.rehydrate();
    });
    expect(battle()).toEqual(played);
  });

  it('opens on New game when no game is in progress', async () => {
    window.history.replaceState(null, '', '/#/play');
    renderApp();
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('forgets the game in progress when another one is drawn', async () => {
    await startGame();
    const { setup, setSetup } = useGameStore.getState();
    if (!setup) throw new Error('No drawn game');
    act(() => setSetup(setup));
    expect(useGameStore.getState().battle).toBeNull();
  });
});
