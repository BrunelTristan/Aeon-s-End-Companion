import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useGameStore } from '@presentation/state/gameStore';
import { renderApp } from '../../test/renderApp';
import { setWideScreen } from '../../test/wideScreen';

const drawGame = async () => {
  const test = renderApp({ at: 'prepare' });
  await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
  await screen.findByRole('heading', { name: 'Your game' });
  return test;
};

const marketCards = () =>
  within(screen.getByRole('heading', { name: 'Market' }).closest('section') as HTMLElement)
    .getAllByRole('button')
    .map((button) => button.textContent);

describe('GameScreen', () => {
  it('shows a market card and draws another one for its pile', async () => {
    await drawGame();
    const before = marketCards();
    await userEvent.click(screen.getAllByRole('button', { name: /Spell/ })[0] as HTMLElement);
    const sheet = screen.getByRole('dialog');
    expect(within(sheet).getByText(/text$/)).toBeInTheDocument();
    expect(within(sheet).getByText('This pile: spell, Any cost.')).toBeInTheDocument();

    await userEvent.click(within(sheet).getByRole('button', { name: 'Draw another' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(marketCards()).not.toEqual(before);
  });

  it('bans a card, which Settings can allow again', async () => {
    const { ports } = await drawGame();
    await userEvent.click(screen.getAllByRole('button', { name: /Gem/ })[0] as HTMLElement);
    const sheet = screen.getByRole('dialog');
    const bannedName = within(sheet).getByRole('heading').textContent ?? '';
    await userEvent.click(within(sheet).getByRole('button', { name: 'Ban this card' }));
    expect(ports.bannedCards.cardIds.size).toBe(1);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    const [bannedId] = [...ports.bannedCards.cardIds];
    expect(bannedName).toContain(bannedId);
    await userEvent.click(
      await screen.findByRole('button', { name: `Allow ${bannedId ?? ''} again` }),
    );
    expect(ports.bannedCards.cardIds.size).toBe(0);
    expect(
      await screen.findByText(
        'No banned cards. You can ban a card from the market of a drawn game.',
      ),
    ).toBeInTheDocument();
  });

  it('draws another nemesis or mage when it was random', async () => {
    await drawGame();
    const nemesisName = () =>
      (
        screen.getByRole('heading', { name: 'Nemesis' }).closest('section') as HTMLElement
      ).querySelector('p')?.textContent;
    const before = nemesisName();
    await userEvent.click(screen.getByRole('button', { name: 'Draw another nemesis' }));
    expect(nemesisName()).not.toBe(before);
    expect(screen.getByRole('button', { name: 'Draw another mage for player 2' })).toBeEnabled();
  });

  it('keeps chosen items: no die, a lock', async () => {
    renderApp({ at: 'prepare' });
    await userEvent.click(await screen.findByRole('button', { name: /Random nemesis/ }));
    await userEvent.click(screen.getByRole('button', { name: /rageborne/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Draw the game' }));
    await screen.findByRole('heading', { name: 'Your game' });
    expect(screen.queryByRole('button', { name: 'Draw another nemesis' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Chosen' })).toBeInTheDocument();
  });

  it('shows a mage ability', async () => {
    await drawGame();
    await userEvent.click(screen.getAllByRole('button', { name: /Player 1/ })[0] as HTMLElement);
    const sheet = screen.getByRole('dialog');
    expect(within(sheet).getByText('Do something.')).toBeInTheDocument();
    expect(within(sheet).getByText('4 charges')).toBeInTheDocument();
  });

  it.each([false, true])('shows the board of the nemesis (wide screen: %s)', async (wide) => {
    setWideScreen(wide);
    await drawGame();
    const nemesisName = useGameStore.getState().setup?.nemesis.name.en ?? '';
    await userEvent.click(screen.getByRole('button', { name: nemesisName }));
    const sheet = within(screen.getByRole('dialog', { name: nemesisName }));
    expect(sheet.getAllByRole('heading', { level: 3 }).map((title) => title.textContent)).toEqual([
      'Setup',
      'Unleash',
      'Rules',
      'Increased difficulty',
    ]);
    expect(sheet.getByText(`${nemesisName} preparation.`)).toBeInTheDocument();
    expect(sheet.getByText(`${nemesisName} unleash effect.`)).toBeInTheDocument();
  });

  it.each([false, true])('only says the mode of an expert game (wide screen: %s)', async (wide) => {
    setWideScreen(wide);
    await drawGame();
    expect(screen.queryByText('Normal')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back to choices' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Expert' }));
    await userEvent.click(screen.getByRole('button', { name: 'Draw the game' }));
    await screen.findByRole('heading', { name: 'Your game' });
    expect(screen.getByText('Expert')).toBeInTheDocument();

    const nemesisName = useGameStore.getState().setup?.nemesis.name.en ?? '';
    await userEvent.click(screen.getByRole('button', { name: nemesisName }));
    expect(within(screen.getByRole('dialog')).getByText('Expert')).toBeInTheDocument();
  });

  it('draws the whole game again', async () => {
    await drawGame();
    const before = marketCards();
    await userEvent.click(screen.getByRole('button', { name: 'Draw again' }));
    expect(marketCards()).toHaveLength(before.length);
    expect(screen.getByRole('heading', { name: 'Your game' })).toBeInTheDocument();
  });

  it('opens on Prepare when there is no drawn game', async () => {
    window.history.replaceState(null, '', '/#/game');
    renderApp();
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });
});
