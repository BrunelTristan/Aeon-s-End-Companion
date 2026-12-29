import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/renderApp';
import { setWideScreen } from '../../test/wideScreen';

const drawGame = async () => {
  setWideScreen(true);
  const test = renderApp({ at: 'prepare' });
  await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
  await screen.findByRole('heading', { name: 'Your game' });
  return test;
};

const market = () =>
  within(screen.getByRole('heading', { name: 'Market' }).closest('section') as HTMLElement);
const cardNames = () =>
  market()
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);

describe('GameTable', () => {
  it('shows every card and ability without opening anything', async () => {
    await drawGame();
    expect(market().getAllByText(/ text$/)).toHaveLength(9);
    expect(screen.getAllByText('Do something.')).toHaveLength(2);
    expect(screen.getByText('Health')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('draws another card for one pile only', async () => {
    await drawGame();
    const before = cardNames();
    const last = before.length - 1;
    await userEvent.click(
      screen.getByRole('button', { name: `Draw another card instead of ${before[last] ?? ''}` }),
    );
    const after = cardNames();
    expect(after[last]).not.toBe(before[last]);
    expect(after.slice(0, last)).toEqual(before.slice(0, last));
  });

  it('bans a card in one click', async () => {
    const { ports } = await drawGame();
    const [first] = cardNames();
    await userEvent.click(screen.getByRole('button', { name: `Ban ${first ?? ''}` }));
    expect(ports.bannedCards.cardIds.size).toBe(1);
    expect(cardNames()).not.toContain(first);
  });

  it('keeps the drawn game when the window becomes narrow', async () => {
    await drawGame();
    const before = cardNames();
    act(() => setWideScreen(false));
    const tiles = market().getAllByRole('button');
    expect(tiles).toHaveLength(9);
    tiles.forEach((tile, index) => expect(tile).toHaveTextContent(before[index] ?? ''));
  });
});
