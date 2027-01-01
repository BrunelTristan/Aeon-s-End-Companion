import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Collection } from '@domain/collection/Collection';
import {
  card,
  fullCardPool,
  mage,
  nemesis,
  readyMadeCards,
  testCatalog,
} from '../../test/catalogFixtures';
import { renderApp } from '../../test/renderApp';
import { setWideScreen } from '../../test/wideScreen';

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

  it('remembers the difficulty mode, and keeps the nemesis', async () => {
    const { ports } = await openPrepare();
    const modes = within(screen.getByRole('group', { name: 'Difficulty mode' }));
    expect(modes.getAllByRole('button')).toHaveLength(2);
    expect(modes.getByRole('button', { name: 'Expert' })).toHaveAccessibleDescription(
      'Play with the increased difficulty rules of the nemesis',
    );
    expect(modes.getByRole('button', { name: 'Normal' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(modes.getByRole('button', { name: 'Expert' }));
    expect(modes.getByRole('button', { name: 'Expert' })).toHaveAttribute('aria-pressed', 'true');
    expect(ports.setupChoices.choices).toMatchObject({ difficultyMode: 'expert', nemesisId: null });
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
    expect(screen.getByRole('button', { name: 'Market: Leaky Purse' })).toBeInTheDocument();
    expect(screen.getByText('Cost < 3')).toBeInTheDocument();
    expect(screen.getAllByText('Cost < 6')).toHaveLength(3);
  });

  describe('ready-made markets', () => {
    const catalog = testCatalog({
      cards: [
        ...fullCardPool(),
        ...readyMadeCards('aeons-end:tutorial'),
        ...readyMadeCards('war-eternal:tutorial'),
      ],
      mages: ['Adelheim', 'Brama', 'Jian', 'Mist', 'Kadir'].map((id) => mage(id)),
      nemeses: [nemesis('Rageborne', 1), nemesis('UmbraTitan', 3, 'war-eternal')],
    });

    const openMarkets = async (boxes: string[]) => {
      const test = renderApp({ at: 'prepare', catalog, collection: Collection.of(boxes) });
      await userEvent.click(await screen.findByRole('button', { name: 'Market: Random' }));
      return test;
    };
    const pickReadyMade = async (name: RegExp) => {
      await userEvent.click(screen.getByRole('button', { name: 'Ready-made' }));
      await userEvent.click(screen.getByRole('button', { name }));
    };

    it('are not offered without their cards', async () => {
      await openPrepare();
      await userEvent.click(screen.getByRole('button', { name: 'Market: Random' }));
      expect(screen.queryByRole('button', { name: 'Ready-made' })).not.toBeInTheDocument();
    });

    it('have a short name with one box, and show their cards and their nemesis', async () => {
      const { ports } = await openMarkets(['aeons-end']);
      await pickReadyMade(/^Tutorial Jade, VriswoodAmber/);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Market: Tutorial' })).toHaveTextContent(
        /^Tutorial$/,
      );
      expect(screen.getByRole('button', { name: /Rageborne/ })).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /Random mage/ })).toHaveLength(2);
      expect(ports.setupChoices.choices?.presetId).toBe('aeons-end:tutorial');

      await userEvent.click(screen.getByRole('button', { name: /^FocusingOrb/ }));
      const sheet = screen.getByRole('dialog', { name: /FocusingOrb/ });
      expect(within(sheet).getByText('FocusingOrb text')).toBeInTheDocument();
      expect(within(sheet).queryByRole('button', { name: 'Draw another' })).toBeNull();
    });

    it('start with the name of their box with several boxes', async () => {
      await openMarkets(['aeons-end', 'war-eternal']);
      await pickReadyMade(/^war-eternal: Tutorial/);
      const market = screen.getByRole('button', { name: 'Market: war-eternal: Tutorial' });
      expect(market).toHaveTextContent(/^war-eternal: Tutorial$/);
      expect(screen.getByRole('button', { name: /UmbraTitan/ })).toBeInTheDocument();

      await userEvent.click(market);
      expect(screen.getByRole('button', { name: 'Ready-made' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    it('bring their four mages to four players', async () => {
      renderApp({ at: 'prepare', catalog });
      await userEvent.click(await screen.findByRole('button', { name: '4' }));
      await userEvent.click(screen.getByRole('button', { name: 'Market: Random' }));
      await pickReadyMade(/^Tutorial/);
      expect(screen.getByRole('button', { name: 'Player 1 Adelheim' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Player 4 Mist' })).toBeInTheDocument();
    });

    it('are laid out by the draw', async () => {
      await openMarkets(['aeons-end']);
      await pickReadyMade(/^Tutorial/);
      await userEvent.click(screen.getByRole('button', { name: 'Draw the game' }));
      expect(await screen.findByRole('heading', { name: 'Your game' })).toBeInTheDocument();
      for (const { id } of readyMadeCards('aeons-end:tutorial')) {
        expect(screen.getByRole('button', { name: new RegExp(`^${id}`) })).toBeInTheDocument();
      }
    });

    it('show whole cards on a wide screen', async () => {
      setWideScreen(true);
      await openMarkets(['aeons-end']);
      await pickReadyMade(/^Tutorial/);
      expect(screen.getByText('Jade text')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Jade/ })).not.toBeInTheDocument();
    });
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
