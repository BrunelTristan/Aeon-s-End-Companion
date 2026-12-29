import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Collection } from '@domain/collection/Collection';
import { card, testCatalog } from '../../test/catalogFixtures';
import { renderApp } from '../../test/renderApp';

const openPrepare = async () => {
  const test = renderApp({ at: 'prepare' });
  await screen.findByRole('heading', { name: 'New game' });
  return test;
};

describe('PrepareScreen', () => {
  it('prefills the defaults: 2 players, random nemesis and mages, random market', async () => {
    await openPrepare();
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Random nemesis/ })).toHaveTextContent(
      'Difficulty: Any',
    );
    expect(screen.getAllByRole('button', { name: /Random mage/ })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Market: Random' })).toBeInTheDocument();
  });

  it('shows one mage slot per player and remembers the choice', async () => {
    const { ports } = await openPrepare();
    await userEvent.click(screen.getByRole('button', { name: '4' }));
    expect(screen.getAllByRole('button', { name: /Random mage/ })).toHaveLength(4);
    expect(ports.setupChoices.choices?.playerCount).toBe(4);
  });

  it('picks a nemesis, or a random one within a difficulty', async () => {
    await openPrepare();
    await userEvent.click(screen.getByRole('button', { name: /Random nemesis/ }));
    const picker = screen.getByRole('dialog', { name: 'Nemesis' });
    await userEvent.click(within(picker).getByRole('button', { name: /crooked-mask/ }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /crooked-mask/ })).toHaveTextContent('Difficulty 5');

    await userEvent.click(screen.getByRole('button', { name: /crooked-mask/ }));
    await userEvent.click(screen.getByRole('button', { name: '7+' }));
    expect(screen.getByRole('button', { name: /Random nemesis/ })).toHaveTextContent(
      'Difficulty: 7+',
    );
  });

  it('searches nemeses', async () => {
    await openPrepare();
    await userEvent.click(screen.getByRole('button', { name: /Random nemesis/ }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search a nemesis' }), 'blight');
    const picker = screen.getByRole('dialog', { name: 'Nemesis' });
    expect(within(picker).getAllByRole('listitem')).toHaveLength(1);
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search a nemesis' }), 'zzz');
    expect(within(picker).getByText('Nothing matches this search.')).toBeInTheDocument();
  });

  it('gives a mage to one player only', async () => {
    await openPrepare();
    const [first, second] = screen.getAllByRole('button', { name: /Random mage/ });
    await userEvent.click(first as HTMLElement);
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Mage of player 1' })).getByRole('button', {
        name: /brama/,
      }),
    );
    expect(screen.getByRole('button', { name: /Player 1 brama/ })).toBeInTheDocument();

    await userEvent.click(second as HTMLElement);
    const picker = screen.getByRole('dialog', { name: 'Mage of player 2' });
    expect(within(picker).getByRole('button', { name: /brama/ })).toHaveTextContent('Player 1');
    await userEvent.click(within(picker).getByRole('button', { name: /brama/ }));

    expect(screen.getByRole('button', { name: /Player 1 Random mage/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Player 2 brama/ })).toBeInTheDocument();
  });

  it('closes a picker with Escape without changing anything', async () => {
    await openPrepare();
    await userEvent.click(screen.getByRole('button', { name: 'Market: Random' }));
    expect(screen.getByRole('dialog', { name: 'Market' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Market: Random' })).toHaveFocus();
  });

  it('shows the slots of the chosen market setup', async () => {
    await openPrepare();
    await userEvent.click(screen.getByRole('button', { name: 'Market: Random' }));
    await userEvent.click(screen.getByRole('button', { name: /Market Setup 2/ }));
    expect(screen.getByRole('button', { name: 'Market: Market Setup 2' })).toBeInTheDocument();
    expect(screen.getByText('Cost < 3')).toBeInTheDocument();
    expect(screen.getAllByText('Cost < 6')).toHaveLength(3);
  });

  it('explains why a market cannot be drawn', async () => {
    renderApp({
      at: 'prepare',
      catalog: testCatalog({ cards: [card('jade', 'gem', 2)] }),
      collection: Collection.of(['aeons-end']),
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Draw the game' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No relic in your collection fits');
    expect(screen.getByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });
});
