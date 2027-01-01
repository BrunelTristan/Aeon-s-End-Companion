import { act, createEvent, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from '@presentation/state/gameStore';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { UNDO_LIMIT } from '@domain/battle/BattleHistory';
import type { MageCards } from '@domain/battle/MageCards';
import { createNemesisPlay } from '@domain/battle/NemesisPlay';
import type { NemesisToken } from '@domain/catalog/Nemesis';
import {
  basicNemesisCards,
  card,
  corruptionRule,
  fullCardPool,
  huskTrack,
  lifelessNemesis,
  nemesis as testNemesis,
  nemesisCard,
  testCatalog,
} from '../../test/catalogFixtures';
import { renderApp } from '../../test/renderApp';
import { setScreen, setWideScreen } from '../../test/wideScreen';

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));

const startGame = async ({
  players = 2,
  expert = false,
  wide = false,
  mageCards = true,
  nemesisCards = true,
  catalog = testCatalog(),
} = {}) => {
  setWideScreen(wide);
  const test = renderApp({ at: 'prepare', mageCards, nemesisCards, catalog });
  await screen.findByRole('button', { name: 'Draw the game' });
  await click(String(players));
  if (expert) await click('Expert');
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
    const [, nemesis, mage] = screen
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
    // In page order: Gravehold, the nemesis, the two mages.
    expect(buttons).toHaveLength(4);
    await userEvent.click(buttons[1] as HTMLElement);
    await userEvent.click(buttons[3] as HTMLElement);
    expect(battle().nemesisLife).toBe((nemesisLife ?? 0) - 1);
    expect(battle().mages.map(({ life }) => life)).toEqual([10, 9]);
    expect(mages().getByText('9 life')).toBeInTheDocument();
  });

  describe('market', () => {
    /** The first pile is a gem: 7 cards. */
    const firstCard = () => {
      const card = useGameStore.getState().setup?.market[0]?.card;
      if (!card) throw new Error('No market');
      return { name: card.name.en, text: card.text.en };
    };
    const button = (name: string) => screen.getByRole('button', { name });
    const nameButton = (name: string) =>
      screen.getByRole('button', { name: new RegExp(`^Costs \\d+ aether ${name}$`) });
    const count = () => battle().market[0]?.count;

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('changes the cards of a pile between 0 and the full pile on %s', async (_, wide) => {
      await startGame({ wide });
      if (!wide) await click('Open the market');
      const { name } = firstCard();
      const add = button(`Add 1 card to ${name}`);
      const remove = button(`Remove 1 card from ${name}`);
      expect(add).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(add);
      expect(count()).toBe(7);

      await userEvent.click(remove);
      expect(count()).toBe(6);
      expect(add).toHaveAttribute('aria-disabled', 'false');
      expect(screen.getAllByText('6 of 7 cards left').length).toBeGreaterThan(0);

      for (let left = 6; left > 0; left -= 1) await userEvent.click(remove);
      expect(remove).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(remove);
      expect(count()).toBe(0);
      await userEvent.click(add);
      expect(count()).toBe(1);
    });

    it('says how many cards are left without opening the market on a phone', async () => {
      await startGame();
      const [first] = within(screen.getByRole('list', { name: 'Market' })).getAllByRole('listitem');
      expect(first).toHaveTextContent(/, Gem, Costs \d+ aether, 7 of 7 cards left$/);
    });

    it('shows the text of a card in the market of a phone', async () => {
      await startGame();
      await click('Open the market');
      const { name, text } = firstCard();
      expect(screen.getByText('Tap a name to read the card.')).toBeInTheDocument();
      await userEvent.click(nameButton(name));
      expect(screen.getByText(text)).toBeInTheDocument();
      await userEvent.click(nameButton(name));
      expect(screen.queryByText(text)).not.toBeInTheDocument();
      await click('Close');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    describe('with a card open on a wide screen', () => {
      const openFirst = async () => {
        await startGame({ wide: true });
        await userEvent.click(nameButton(firstCard().name));
        expect(screen.getByRole('region', { name: firstCard().name })).toHaveTextContent(
          firstCard().text,
        );
      };
      const isOpen = () => screen.queryByText(firstCard().text) !== null;

      it('keeps the counters usable, and switches to another card', async () => {
        await openFirst();
        await click(`Remove 1 card from ${firstCard().name}`);
        expect(count()).toBe(6);
        expect(isOpen()).toBe(true);
        const second = useGameStore.getState().setup?.market[1]?.card;
        await userEvent.click(nameButton(second?.name.en ?? ''));
        expect(isOpen()).toBe(false);
        expect(screen.getByText(second?.text.en ?? '')).toBeInTheDocument();
      });

      it('closes with its button, which gives the focus back to the name', async () => {
        await openFirst();
        await click('Close');
        expect(isOpen()).toBe(false);
        expect(nameButton(firstCard().name)).toHaveFocus();
      });

      it('closes with Escape or a tap elsewhere, which still does its action', async () => {
        await openFirst();
        await userEvent.keyboard('{Escape}');
        expect(isOpen()).toBe(false);
        await userEvent.click(nameButton(firstCard().name));
        await click('Remove 1 life from Gravehold');
        expect(isOpen()).toBe(false);
        expect(battle().graveholdLife).toBe(29);
      });

      it('closes with the back button, without leaving the game', async () => {
        await openFirst();
        act(() => window.history.back());
        await waitFor(() => expect(isOpen()).toBe(false));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        act(() => window.history.back());
        expect(await screen.findByRole('button', { name: /^Continue/ })).toBeEnabled();
      });
    });
  });

  describe('life on a phone', () => {
    /** A game where it is the turn of the first mage, of the nemesis, or of nobody yet. */
    const startTurn = async (kind: 'player' | 'nemesis' | null, players = 3) => {
      await startGame({ players });
      const deck = [
        { kind: 'player', seat: 0 },
        { kind: 'nemesis' },
        { kind: 'player', seat: 1 },
      ] as const;
      const drawn = deck.filter((card) => card.kind === kind).slice(0, 1);
      act(() =>
        useGameStore.getState().setBattle({ ...battle(), turnOrder: { deck: [...deck], drawn } }),
      );
    };
    const item = (seat: number) => {
      const found = mages()
        .getAllByRole('listitem')
        .filter(
          ({ parentElement }) => parentElement === screen.getByRole('list', { name: 'Mages' }),
        )[seat];
      if (!found) throw new Error('No such mage');
      return within(found);
    };
    const toggle = (seat: number) => item(seat).getByRole('button', { expanded: false });
    const removeLife = (seat: number) =>
      item(seat).queryByRole('button', { name: /^Remove 1 life/ });

    it("changes the nemesis' life, whoever plays", async () => {
      await startTurn(null);
      const nemesis = within(screen.getByRole('region', { name: 'Nemesis' }));
      const { nemesisLife } = battle();
      await userEvent.click(nemesis.getByRole('button', { name: /^Remove 1 life/ }));
      expect(battle().nemesisLife).toBe((nemesisLife ?? 0) - 1);
      await userEvent.click(nemesis.getByRole('button', { name: /^Add 1 life/ }));
      expect(battle().nemesisLife).toBe(nemesisLife);
    });

    it('changes the life of the mage who plays; the others keep one line', async () => {
      await startTurn('player');
      await userEvent.click(removeLife(0) as HTMLElement);
      expect(battle().mages.map(({ life }) => life)).toEqual([9, 10, 10]);
      expect(removeLife(1)).not.toBeInTheDocument();
      expect(item(0).queryByRole('button', { expanded: true })).not.toBeInTheDocument();
    });

    it.each(['player', 'nemesis', null] as const)(
      'opens another mage to change their life (turn: %s)',
      async (kind) => {
        await startTurn(kind);
        const turn = status();
        await userEvent.click(toggle(1));
        await userEvent.click(removeLife(1) as HTMLElement);
        expect(battle().mages.map(({ life }) => life)).toEqual([10, 9, 10]);
        expect(status()).toBe(turn);
        // Whoever plays gives the room.
        expect(removeLife(0)).not.toBeInTheDocument();

        await userEvent.click(item(1).getByRole('button', { expanded: true }));
        expect(removeLife(1)).not.toBeInTheDocument();
        expect(item(1).getByText('9 life')).toBeInTheDocument();
        if (kind === 'player') expect(removeLife(0)).toBeInTheDocument();
      },
    );

    describe('when a mage plays who is not the first one', () => {
      // jsdom has no scrollIntoView.
      afterEach(() => Reflect.deleteProperty(Element.prototype, 'scrollIntoView'));

      it('opens them in their place, and scrolls to them', async () => {
        await startTurn(null);
        const scrolledTo: unknown[] = [];
        Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
          scrolledTo.push(this);
        });
        const names = () =>
          mages()
            .getAllByRole('heading')
            .map(({ textContent }) => textContent);
        const before = names();
        act(() =>
          useGameStore.getState().setBattle({
            ...battle(),
            turnOrder: { deck: [], drawn: [{ kind: 'player', seat: 2 }] },
          }),
        );

        expect(names()).toEqual(before);
        expect(removeLife(2)).toBeInTheDocument();
        expect(removeLife(0)).not.toBeInTheDocument();
        expect(scrolledTo).toEqual([mages().getAllByRole('heading')[2]?.closest('li')]);
      });
    });

    it('goes back to the mage who plays with a tap on their line', async () => {
      await startTurn('player');
      await userEvent.click(toggle(2));
      await userEvent.click(toggle(0));
      expect(removeLife(0)).toBeInTheDocument();
      expect(removeLife(2)).not.toBeInTheDocument();
    });

    it('opens one mage at a time, until the next turn', async () => {
      await startTurn(null);
      await userEvent.click(toggle(1));
      await userEvent.click(toggle(2));
      expect(removeLife(1)).not.toBeInTheDocument();
      expect(removeLife(2)).toBeInTheDocument();
      // The first card of the deck is the first mage's.
      await click(/^Draw turn/);
      expect(removeLife(0)).toBeInTheDocument();
      expect(removeLife(2)).not.toBeInTheDocument();
    });
  });

  describe.each([{ wide: false }, { wide: true }])('turn order cards (wide: $wide)', ({ wide }) => {
    /** Player 2 is playing. */
    const open = async () => {
      await startGame({ players: 4, wide });
      act(() =>
        useGameStore.getState().setBattle({
          ...battle(),
          turnOrder: {
            deck: [{ kind: 'nemesis' }, { kind: 'player', seat: 0 }, { kind: 'player', seat: 2 }],
            drawn: [{ kind: 'player', seat: 3 }, { kind: 'nemesis' }, { kind: 'player', seat: 1 }],
          },
        }),
      );
      await click(/^Turn order/);
    };
    const lines = (pile: string) =>
      within(within(screen.getByRole('dialog')).getByRole('region', { name: pile }))
        .queryAllByRole('listitem')
        .map(
          (item) => item.querySelector(':scope > span:not([aria-hidden])')?.firstChild?.textContent,
        );
    const inDiscardPile = (name: string) =>
      userEvent.click(
        within(screen.getByRole('region', { name: 'Discard pile' })).getByRole('button', { name }),
      );

    it('shows the cards of the draw pile, which stay seen on the table', async () => {
      await open();
      expect(lines('Draw pile')).toEqual(['Hidden', 'Hidden', 'Hidden']);
      await click('Show this card: card 2');
      expect(lines('Draw pile')).toEqual(['Hidden', 'Player 1', 'Hidden']);
      await click('Close');
      expect(
        screen.getByRole('button', {
          name: 'Turn order. Draw pile: Hidden, Player 1, Hidden. Discard pile: Player 4, Nemesis, Player 2',
        }),
      ).toBeInTheDocument();
    });

    it('puts the draw pile in another order', async () => {
      await open();
      await click('Show all');
      expect(screen.queryByRole('button', { name: 'Show all' })).not.toBeInTheDocument();
      await click('Move down: Nemesis');
      expect(lines('Draw pile')).toEqual(['Player 1', 'Nemesis', 'Player 3']);
      await click('Move up: Player 3');
      expect(lines('Draw pile')).toEqual(['Player 1', 'Player 3', 'Nemesis']);
      expect(screen.getByRole('button', { name: 'Move down: Nemesis' })).toBeDisabled();
      await click('Put at the bottom of the draw pile: Player 1');
      // The discard pile has the same button for its own cards.
      expect(lines('Draw pile')).toEqual(['Player 3', 'Nemesis', 'Player 1']);
    });

    it('discards the next card without changing the turn', async () => {
      await open();
      await click('Show this card: card 1');
      await click('Discard: Nemesis');
      expect(lines('Discard pile')).toEqual(['Player 2', 'Nemesis', 'Nemesis', 'Player 4']);
      expect(status()).toBe('Player 2 is playing');
    });

    it('puts discarded cards back, and goes on with the turn', async () => {
      await open();
      await inDiscardPile('Put on top of the draw pile: Player 4');
      await inDiscardPile('Put at the bottom of the draw pile: Player 2');
      expect(lines('Draw pile')).toEqual(['Player 4', 'Hidden', 'Hidden', 'Hidden', 'Player 2']);
      expect(lines('Discard pile')).toEqual(['Nemesis']);
      expect(status()).toBe('Player 2 is playing');

      await inDiscardPile('Shuffle into the draw pile: Nemesis');
      expect(lines('Draw pile')).toEqual(Array(6).fill('Hidden'));
      expect(screen.getByText('No card drawn this round.')).toBeInTheDocument();
      await click('Close');
      expect(status()).toBe('Player 2 is playing');
      expect(screen.getByRole('button', { name: 'Draw turn 6 cards left' })).toBeInTheDocument();
    });
  });

  it('cannot discard a turn order card before the first turn', async () => {
    await startGame();
    await click(/^Turn order/);
    await click('Show all');
    expect(screen.queryByRole('button', { name: /^Discard/ })).not.toBeInTheDocument();
  });

  describe('wild card', () => {
    const drawWild = async (wide: boolean) => {
      await startGame({ players: 3, wide });
      act(() =>
        useGameStore.getState().setBattle({
          ...battle(),
          turnOrder: { deck: [{ kind: 'wild' }, { kind: 'nemesis' }], drawn: [] },
        }),
      );
      await click(/^Draw turn/);
      expect(status()).toBe('Wild card: choose who plays');
    };
    const nameButton = (seat: number) =>
      within(mages().getAllByRole('heading', { level: 2 })[seat] as HTMLElement).queryByRole(
        'button',
      );
    const choose = (seat: number) => userEvent.click(nameButton(seat) as HTMLElement);

    it('gives the turn to the first mage opened on a phone, not to the next ones', async () => {
      await drawWild(false);
      await choose(1);
      expect(status()).toBe('Player 2 is playing');
      expect(screen.queryByText('Wild card: choose who plays')).not.toBeInTheDocument();
      // Only the mage who plays is open without a button to close them.
      expect(nameButton(1)).not.toBeInTheDocument();
      expect(mages().getAllByRole('button', { name: /^Remove 1 life/ })).toHaveLength(1);

      await choose(2);
      expect(nameButton(2)).toHaveAttribute('aria-expanded', 'true');
      expect(status()).toBe('Player 2 is playing');
      await click(/^Draw turn/);
      expect(status()).toBe('The nemesis is playing');
    });

    it('gives the turn to the mage chosen on a wide screen', async () => {
      await drawWild(true);
      await userEvent.click(mages().getAllByRole('button', { name: /^Remove 1 life/ })[2]!);
      expect(status()).toBe('Wild card: choose who plays');
      await choose(1);
      expect(status()).toBe('Player 2 is playing');
      expect(nameButton(0)).not.toBeInTheDocument();
    });
  });

  it.each([false, true])(
    'shows the board of the nemesis, without its setup (wide screen: %s)',
    async (wide) => {
      await startGame({ wide });
      const name = useGameStore.getState().setup?.nemesis.name.en ?? '';
      await click(name);
      const sheet = within(screen.getByRole('dialog', { name }));
      expect(sheet.getAllByRole('heading', { level: 3 }).map((title) => title.textContent)).toEqual(
        ['Unleash', 'Rules', 'Increased difficulty'],
      );
      expect(sheet.getByText(`${name} unleash effect.`)).toBeInTheDocument();
      expect(sheet.queryByText(`${name} preparation.`)).not.toBeInTheDocument();

      await click('Close');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    },
  );

  describe('nemesis tokens', () => {
    const withToken = (token?: NemesisToken) =>
      testCatalog({
        nemeses: [{ ...testNemesis('rageborne', 3), token }],
        nemesisCards: basicNemesisCards(),
      });
    const fury: NemesisToken = { name: { en: 'Fury' }, symbol: 'fury', start: 1 };
    const deckBar = () => screen.queryByRole('img', { name: /^Nemesis deck/ });

    it('shows them in a tile on a phone, which opens in the place of the deck', async () => {
      await startGame({ catalog: withToken(fury) });
      expect(deckBar()).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Fury: add 1' })).not.toBeInTheDocument();

      await click('Fury: 1');
      expect(deckBar()).not.toBeInTheDocument();
      await click('Fury: add 1');
      await click('Fury: add 1');
      await click('Fury: remove 1');
      expect(battle().nemesisTokens).toBe(2);

      await click('Fury: 2');
      expect(screen.queryByRole('button', { name: 'Fury: add 1' })).not.toBeInTheDocument();
      expect(deckBar()).toBeInTheDocument();
    });

    it('changes them directly on a wide screen, before the life', async () => {
      await startGame({ catalog: withToken(fury), wide: true });
      await click('Fury: add 1');
      expect(battle().nemesisTokens).toBe(2);
      const labels = within(screen.getByRole('region', { name: 'Nemesis' }))
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') ?? button.textContent);
      expect(labels.slice(0, 4)).toEqual([
        'rageborne',
        'Fury: remove 1',
        'Fury: add 1',
        'Remove 1 life from rageborne',
      ]);
    });

    it.each([false, true])('stops at the limits of the nemesis (wide screen: %s)', async (wide) => {
      await startGame({ catalog: withToken({ start: 3, min: 2, max: 4 }), wide });
      if (!wide) await click('Nemesis tokens: 3');
      const remove = screen.getByRole('button', { name: 'Nemesis tokens: remove 1' });
      const add = screen.getByRole('button', { name: 'Nemesis tokens: add 1' });
      expect(remove).toHaveAttribute('aria-disabled', 'false');
      expect(add).toHaveAttribute('aria-disabled', 'false');

      await userEvent.dblClick(remove);
      expect(battle().nemesisTokens).toBe(2);
      expect(remove).toHaveAttribute('aria-disabled', 'true');

      await userEvent.tripleClick(add);
      expect(battle().nemesisTokens).toBe(4);
      expect(add).toHaveAttribute('aria-disabled', 'true');
    });

    it.each([false, true])(
      'shows their life while a card gives them some, without a button for it (wide screen: %s)',
      async (wide) => {
        const multitudes = nemesisCard('multitudes', { type: 'power', power: 3, tokenLife: 2 });
        const catalog = withToken({ name: { en: 'Husks' }, symbol: 'husk', start: 7 });
        await startGame({
          catalog: { ...catalog, nemesisCards: [...catalog.nemesisCards, multitudes] },
          wide,
        });
        const nemesis = within(screen.getByRole('region', { name: 'Nemesis' }));
        if (!wide) await click('Husks: 7');
        const buttons = nemesis.getAllByRole('button').length;
        expect(nemesis.getByText('Husks: 7')).toBeInTheDocument();

        const setInPlay = (inPlay: boolean) => {
          const play = createNemesisPlay([multitudes]);
          const nemesisCards = inPlay ? { ...play, deck: [], inPlay: play.deck } : play;
          act(() => useGameStore.getState().setBattle({ ...battle(), nemesisCards }));
        };
        setInPlay(true);
        expect(nemesis.getByText('Husks: 7, 2 life each')).toBeInTheDocument();
        const names = nemesis.getAllByRole('button').map((b) => b.getAttribute('aria-label'));
        expect(names.filter((name) => name?.startsWith('Husks'))).toEqual([
          ...(wide ? [] : ['Husks: 7, 2 life each']),
          'Husks: remove 1',
          'Husks: add 1',
        ]);

        setInPlay(false);
        expect(nemesis.getByText('Husks: 7')).toBeInTheDocument();
        expect(nemesis.getAllByRole('button')).toHaveLength(buttons);
      },
    );

    it('calls the generic ones nemesis tokens', async () => {
      await startGame({ catalog: withToken({ start: 0 }) });
      expect(screen.getByRole('button', { name: 'Nemesis tokens: 0' })).toBeInTheDocument();
    });

    it.each([false, true])(
      'shows nothing for a nemesis without tokens (wide screen: %s)',
      async (wide) => {
        await startGame({ catalog: withToken(), wide });
        expect(battle().nemesisTokens).toBeNull();
        expect(screen.queryByText(/nemesis tokens/i)).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /nemesis tokens/i })).not.toBeInTheDocument();
      },
    );
  });

  describe('side board', () => {
    const catalog = testCatalog({
      nemeses: [
        {
          ...testNemesis('queen', 3),
          token: { name: { en: 'Husks' }, symbol: 'husk', start: 5, max: 15 },
          sideBoard: huskTrack,
        },
      ],
    });
    const board = () => within(screen.getByRole('dialog', { name: 'Husk Track' }));
    const current = () =>
      within(
        board()
          .getAllByRole('listitem')
          .find((line) => line.getAttribute('aria-current')) as HTMLElement,
      );
    const open = (wide: boolean) => click(wide ? 'Husk Track' : /^Husks: \d+$/);

    it.each([{ wide: false }, { wide: true }])(
      'highlights one line, and does what it says (wide screen: $wide)',
      async ({ wide }) => {
        await startGame({ catalog, wide });
        await open(wide);
        expect(
          board()
            .getAllByRole('heading', { level: 3 })
            .map((h) => h.textContent),
        ).toEqual(['0–3 husks', '4–6 husks', '7–10 husks', '11–12 husks', '13+ husks']);
        expect(current().getByText('Discard a spell. Place two husks.')).toBeInTheDocument();

        await click('Place 2 husks');
        expect(battle().nemesisTokens).toBe(7);
        expect(board().getAllByText('Husks: 2 added')).not.toHaveLength(0);
        expect(screen.queryByRole('button', { name: 'Place 2 husks' })).not.toBeInTheDocument();

        // Some cards use the board twice: it stays open, on its new line.
        expect(current().getByRole('heading')).toHaveTextContent('7–10 husks');
        await click('Gravehold suffers 5 damage');
        expect(battle().graveholdLife).toBe(25);
        expect(battle().nemesisTokens).toBe(7);

        await click('Close');
        await click('Undo: Gravehold suffers 5 damage');
        await click('Undo: Husks: 2 added');
        expect(battle().nemesisTokens).toBe(5);
        expect(battle().graveholdLife).toBe(30);
      },
    );

    it('changes the tokens one by one in the window, the only place to do it on a phone', async () => {
      await startGame({ catalog });
      expect(screen.queryByRole('button', { name: 'Husks: add 1' })).not.toBeInTheDocument();
      await open(false);
      await userEvent.dblClick(board().getByRole('button', { name: 'Husks: remove 1' }));
      expect(battle().nemesisTokens).toBe(3);
      expect(current().getByRole('heading')).toHaveTextContent('0–3 husks');
      await click('Place 4 husks');
      await userEvent.click(board().getByRole('button', { name: 'Husks: add 1' }));
      expect(battle().nemesisTokens).toBe(8);
      // What was resolved before is no longer said.
      expect(board().queryByText(/added$/)).not.toBeInTheDocument();
    });

    it('keeps − and + on the page of a wide screen', async () => {
      await startGame({ catalog, wide: true });
      await click('Husks: add 1');
      expect(battle().nemesisTokens).toBe(6);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('has nothing to do on the line where the players lose', async () => {
      await startGame({ catalog });
      act(() => useGameStore.getState().setBattle({ ...battle(), nemesisTokens: 13 }));
      await open(false);
      expect(current().getByText('The players lose.')).toBeInTheDocument();
      expect(current().queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('side deck', () => {
    const catalog = testCatalog({
      nemeses: [
        {
          ...testNemesis('rageborne', 3),
          token: { name: { en: 'Fury' }, symbol: 'fury', start: 1 },
          sideDeck: { type: 'strike', from: 4, tokensLost: { normal: 3, expert: 1 } },
        },
      ],
      nemesisCards: [
        ...basicNemesisCards(),
        nemesisCard('raze', {
          nemesisId: 'rageborne',
          type: 'strike',
          tier: 0,
          text: { en: 'Gravehold suffers 3 damage.' },
        }),
      ],
    });
    /** A game where the nemesis plays next, with this deck and this much Fury. */
    const playing = async (
      deck: Parameters<typeof createNemesisPlay>[0],
      fury: number,
      wide: boolean,
      { inPlay = 0, expert = false } = {},
    ) => {
      await startGame({
        catalog: { ...catalog, nemesisCards: [...catalog.nemesisCards, ...deck] },
        wide,
        expert,
      });
      const play = createNemesisPlay(deck);
      act(() =>
        useGameStore.getState().setBattle({
          ...battle(),
          nemesisTokens: fury,
          nemesisCards: {
            ...play,
            deck: play.deck.slice(inPlay),
            inPlay: play.deck.slice(0, inPlay),
          },
          turnOrder: { deck: [{ kind: 'nemesis' }, { kind: 'player', seat: 0 }], drawn: [] },
        }),
      );
      await click(/^Draw turn/);
    };
    const headings = () =>
      within(screen.getByRole('list', { name: 'Nemesis cards in play' }))
        .getAllByRole('listitem')
        .map((item) => {
          const name = within(item).queryByRole('heading')?.textContent ?? 'placeholder';
          return item.getAttribute('aria-current') ? `> ${name}` : name;
        });
    const cleave = nemesisCard('cleave', { sideDraws: 1, text: { en: 'rageborne Strikes.' } });
    const skewer = nemesisCard('skewer');

    it.each([{ wide: false }, { wide: true }])(
      'draws the side card of a card right after it, without another tap (wide screen: $wide)',
      async ({ wide }) => {
        await playing([cleave, skewer], 2, wide);
        expect(headings()).toEqual(['cleave', '> raze']);
        expect(status()).toBe('The nemesis is playing: raze');
        expect(screen.getByText('Gravehold suffers 3 damage.')).toBeInTheDocument();
        expect(screen.getByText('Strike · cleave')).toBeInTheDocument();
        await click(/^Draw turn/);
        expect(battle().nemesisTokens).toBe(2);
        expect(screen.queryByText('raze')).not.toBeInTheDocument();
      },
    );

    it.each([
      { wide: false, fury: 3, loss: 3 },
      { wide: true, fury: 2, loss: 2 },
    ])(
      'removes Fury with the button of the side card, once (wide screen: $wide, $fury Fury)',
      async ({ wide, fury, loss }) => {
        await playing([cleave, skewer], fury, wide);
        const button = screen.getByRole('button', { name: `Fury: remove ${String(loss)}` });
        expect(button).toHaveAttribute('aria-disabled', 'false');
        await userEvent.click(button);
        expect(battle().nemesisTokens).toBe(0);
        expect(button).toHaveAttribute('aria-disabled', 'true');
        expect(button).toHaveTextContent(`−${String(loss)}`);
        expect(within(button).getByText('Resolved')).toBeInTheDocument();

        act(() => useGameStore.getState().setBattle({ ...battle(), nemesisTokens: 5 }));
        await userEvent.click(button);
        expect(battle().nemesisTokens).toBe(5);
      },
    );

    it.each([{ wide: false }, { wide: true }])(
      'removes only 1 Fury in expert mode, which the page reminds of (wide screen: $wide)',
      async ({ wide }) => {
        await playing([cleave, skewer], 5, wide, { expert: true });
        expect(screen.getByText('Expert')).toBeInTheDocument();
        // On a wide screen, the − of the Fury has the same name.
        const cards = within(screen.getByRole('list', { name: 'Nemesis cards in play' }));
        await userEvent.click(cards.getByRole('button', { name: 'Fury: remove 1' }));
        expect(battle().nemesisTokens).toBe(4);
        // With 4 Fury left, it Strikes again at the end of its turn.
        expect(headings()).toEqual(['cleave', '> raze', 'placeholder']);
      },
    );

    it('has no Fury to remove when the nemesis has no token left', async () => {
      await playing([cleave, skewer], 0, false);
      expect(headings()).toEqual(['cleave', '> raze']);
      expect(screen.queryByRole('button', { name: /^Fury: remove/ })).not.toBeInTheDocument();
    });

    it.each([{ wide: false }, { wide: true }])(
      'goes through both side cards of a power before the new card (wide screen: $wide)',
      async ({ wide }) => {
        const rolling = nemesisCard('rolling', { type: 'power', power: 1, sideDraws: 2 });
        await playing([rolling, skewer], 6, wide, { inPlay: 1 });
        expect(headings()).toEqual(['rolling', '> raze', 'placeholder']);
        expect(screen.queryByText('Triggers now!')).not.toBeInTheDocument();
        await click('Fury: remove 3');
        await click('Next strike Strike 1 of 2');
        expect(screen.getByText('Strike 2 of 2 · rolling')).toBeInTheDocument();
        await click('Fury: remove 3');
        await click('Power done Discard it');
        expect(headings()).toEqual(['> skewer']);
        expect(battle().nemesisTokens).toBe(0);
      },
    );

    it.each([{ wide: false }, { wide: true }])(
      'keeps the place of the side card of the end of the turn as Fury is counted (wide screen: $wide)',
      async ({ wide }) => {
        await playing([skewer, cleave], 3, wide);
        expect(headings()).toEqual(['> skewer']);
        if (!wide) await click('Fury: 3');
        await click('Fury: add 1');
        expect(headings()).toEqual(['> skewer', 'placeholder']);
        expect(screen.getByText('4 Fury or more')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /^Draw turn/ })).not.toBeInTheDocument();

        await click('Strike End of the nemesis turn');
        expect(headings()).toEqual(['skewer', '> raze']);
        expect(screen.getByText('Strike · 4 Fury or more')).toBeInTheDocument();
        await click('Fury: remove 3');
        expect(battle().nemesisTokens).toBe(1);
        await click(/^Draw turn/);
        expect(battle().nemesisTokens).toBe(1);
      },
    );

    it('keeps the text of the side card on a phone while a mage is open', async () => {
      await playing([cleave, skewer], 2, false);
      const [first] = mages().getAllByRole('button', { expanded: false });
      await userEvent.click(first as HTMLElement);
      expect(screen.getByText('Gravehold suffers 3 damage.')).toBeInTheDocument();
    });
  });

  describe('side pile', () => {
    const corruption = (id: string) =>
      nemesisCard(id, { type: 'corruption', tier: 0, nemesisId: 'mask' });
    const startWithPile = (
      options: {
        players?: number;
        expert?: boolean;
        wide?: boolean;
        mageCards?: boolean;
        left?: string[];
      } = {},
    ) => {
      const { left = ['contagion', 'nothingness', 'grim-sight'], ...others } = options;
      return startGame({
        ...others,
        catalog: testCatalog({
          nemeses: [{ ...testNemesis('mask', 5), sidePile: corruptionRule }],
          nemesisCards: [...basicNemesisCards(), ...left.map(corruption)],
        }),
      });
    };
    const mageName = (seat: number) => useGameStore.getState().setup?.mages[seat]?.name.en ?? '';
    const cardsOf = (seat: number) => battle().mages[seat]?.cards;
    const nextId = () => battle().sidePile?.cards[0] ?? '';

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('gives corruptions on top of the decks without naming them, on %s', async (_, wide) => {
      await startWithPile({ wide });
      await click('Corruptions: 3 left');
      const sheet = within(screen.getByRole('dialog', { name: 'Corruptions: 3 left' }));
      const [first, second] = battle().sidePile?.cards ?? [];
      await click(`Top of the deck: ${mageName(1)}`);
      await click(`Top of the deck: ${mageName(1)}`);
      expect(cardsOf(1)?.deck.slice(0, 2)).toEqual([second, first]);
      expect(
        sheet.getByText(`${mageName(1)} gains a corruption, on top of the deck`),
      ).toBeInTheDocument();
      expect(sheet.queryByText(new RegExp(first ?? ''))).not.toBeInTheDocument();
      await click('Done');
      expect(screen.getByRole('button', { name: 'Corruptions: 1 left' })).toBeInTheDocument();
    });

    it('shuffles the discard pile in for an Unleash, which can be undone', async () => {
      await startWithPile();
      const before = cardsOf(0);
      const id = nextId();
      await click('Corruptions: 3 left');
      await click(`Shuffle into the deck: ${mageName(0)}`);
      expect(cardsOf(0)?.deck.toSorted()).toEqual([...(before?.deck ?? []), id].toSorted());
      expect(cardsOf(0)?.discarded).toEqual([]);
      await click('Done');
      await click(`Undo: ${mageName(0)} gains a corruption, shuffled into the deck`);
      expect(cardsOf(0)).toEqual(before);
      expect(battle().sidePile?.cards).toHaveLength(3);
    });

    it('shows a corruption in hand, which goes back under the pile once destroyed', async () => {
      await startWithPile({ wide: true });
      const id = nextId();
      await click('Corruptions: 3 left');
      await click(`Hand: ${mageName(0)}`);
      await click('Done');
      await click(id);
      const sheet = screen.getByRole('dialog', { name: `Cards of ${mageName(0)}` });
      expect(within(sheet).getByText('Corruption')).toBeInTheDocument();
      await click(`Destroy: ${id}`);
      expect(battle().sidePile?.cards.at(-1)).toBe(id);
      expect(battle().sidePile?.cards).toHaveLength(3);
    });

    describe('in expert mode', () => {
      const question = () => screen.queryByRole('group', { name: 'In whose discard pile?' });
      /** The first mage has a corruption in hand, and the window of their cards is open on it. */
      const openCorruption = async (options: Parameters<typeof startWithPile>[0] = {}) => {
        await startWithPile({ expert: true, ...options });
        const id = nextId();
        await click('Corruptions: 3 left');
        await click(`Hand: ${mageName(0)}`);
        await click('Done');
        if (!options.wide) await click(mageName(0));
        await click(id);
        return id;
      };

      it.each([
        ['a phone', false],
        ['a wide screen', true],
      ])('asks which discard pile takes a destroyed corruption, on %s', async (_, wide) => {
        const id = await openCorruption({ players: 4, wide });
        const before = battle();
        await click(`Destroy: ${id}`);
        expect(battle()).toBe(before);
        const choice = within(question() as HTMLElement);
        expect(choice.getAllByRole('button')).toHaveLength(4);

        await userEvent.click(choice.getByRole('button', { name: new RegExp(mageName(2)) }));
        expect(question()).not.toBeInTheDocument();
        expect(cardsOf(0)?.hand).not.toContain(id);
        expect(cardsOf(2)?.discarded).toEqual([id]);
        expect(battle().sidePile?.cards).toHaveLength(2);

        await click('Close');
        await click(
          `Undo: ${mageName(0)} destroys ${id}, now in the discard pile of ${mageName(2)}`,
        );
        expect(battle()).toEqual(before);
      });

      it('destroys nothing when the players change their mind', async () => {
        const id = await openCorruption();
        await click(`Destroy: ${id}`);
        await click(`Destroy: ${id}`);
        expect(question()).not.toBeInTheDocument();
        expect(cardsOf(0)?.hand).toContain(id);
      });

      it('asks nothing for the other cards', async () => {
        await openCorruption();
        await click('Destroy: Crystal');
        expect(question()).not.toBeInTheDocument();
        expect(battle().mages.flatMap(({ cards }) => cards.discarded)).toEqual([]);
      });

      it('asks nothing to a mage who plays alone', async () => {
        const id = await openCorruption({ players: 1 });
        await click(`Destroy: ${id}`);
        expect(question()).not.toBeInTheDocument();
        expect(cardsOf(0)?.discarded).toEqual([id]);
      });
    });

    it('damages Gravehold once it is empty, from the window then from the tile', async () => {
      await startWithPile({ left: ['contagion'] });
      await click('Corruptions: 1 left');
      await click(`Hand: ${mageName(0)}`);
      const sheet = within(screen.getByRole('dialog', { name: 'No corruption left' }));
      expect(sheet.queryByRole('button', { name: /^Hand/ })).not.toBeInTheDocument();
      await click(/^Gravehold suffers 2 damage/);
      expect(battle().graveholdLife).toBe(28);
      await click('Done');

      await click('No corruption left: Gravehold suffers 2 damage');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(battle().graveholdLife).toBe(26);
      await click('Undo: Gravehold suffers 2 damage');
      expect(battle().graveholdLife).toBe(28);
    });

    it('is not shown once the cards of the mages are turned off', async () => {
      await startWithPile({ mageCards: false });
      expect(battle().sidePile).not.toBeNull();
      expect(screen.queryByRole('button', { name: /corruption/i })).not.toBeInTheDocument();
    });

    it('is missing for a nemesis without corruptions', async () => {
      await startGame();
      expect(battle().sidePile).toBeNull();
      expect(screen.queryByRole('button', { name: /corruption/i })).not.toBeInTheDocument();
    });
  });

  describe('extra pile', () => {
    const devouring = (id: string) => nemesisCard(id, { text: { en: 'Devour a card.' } });
    const startWithPile = ({
      costs = [2, 3, 4],
      ...options
    }: { wide?: boolean; mageCards?: boolean; expert?: boolean; costs?: number[] } = {}) =>
      startGame({
        ...options,
        catalog: testCatalog({
          // The market has the three gems.
          cards: [
            ...fullCardPool().filter(({ type }) => type !== 'gem'),
            ...costs.map((cost, n) => card(`gem-${String(n)}`, 'gem', cost)),
          ],
          nemeses: [
            {
              ...testNemesis('glutton', 5),
              extraPile: {
                type: 'devoured',
                startsWith: 'gem',
                moreCards: { normal: 0, expert: 9 },
                emptyDamage: 2,
              },
            },
          ],
          nemesisCards: basicNemesisCards().map(({ id, tier }) => ({ ...devouring(id), tier })),
        }),
      });
    const marketCard = (index: number) => {
      const found = useGameStore.getState().setup?.market[index]?.card;
      if (!found) throw new Error('No such pile');
      return { id: found.id, name: found.name.en, text: found.text.en };
    };
    const pile = () => battle().extraPile?.cards ?? [];
    const devour = (index: number) => click(new RegExp(`^Devour ${marketCard(index).name}, `));
    const openDevouring = async (wide: boolean) => {
      if (!wide) await click('Open the market');
      await userEvent.click(screen.getAllByRole('button', { name: 'Devour cards' })[0]!);
    };
    const nemesisPlays = () =>
      act(() => {
        const turnOrder = { deck: [{ kind: 'nemesis' }] as const, drawn: [] };
        useGameStore.getState().setBattle({ ...battle(), turnOrder });
      });
    const openPile = () => click(/^Devoured/);
    const pileWindow = () => within(screen.getByRole('dialog', { name: /^Devoured pile/ }));

    it('is counted after the nine piles of a phone', async () => {
      await startWithPile();
      const strip = within(screen.getByRole('list', { name: 'Market' }));
      expect(strip.getAllByRole('listitem')).toHaveLength(10);
      expect(strip.getByText('Devoured pile: 3')).toBeInTheDocument();
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('takes cards of the market in a row, and can be undone, on %s', async (_, wide) => {
      await startWithPile({ wide });
      const start = battle();
      await openDevouring(wide);
      await devour(3);
      await devour(8);
      expect(pile().slice(0, 2)).toEqual([marketCard(8).id, marketCard(3).id]);
      expect(battle().market[3]?.count).toBe((start.market[3]?.count ?? 0) - 1);
      expect(screen.getByText(new RegExp(`^${marketCard(8).name} → devoured pile`))).toBeVisible();
      await click(wide ? 'Done' : 'Close');
      await click(`Undo: ${marketCard(8).name} is devoured`);
      await click(`Undo: ${marketCard(3).name} is devoured`);
      expect(battle()).toEqual(start);
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('is filled from the tile beside the nemesis, on %s', async (_, wide) => {
      await startWithPile({ wide });
      const nemesis = within(screen.getByRole('region', { name: 'Nemesis' }));
      await userEvent.click(
        nemesis.getByRole('button', { name: 'Devour cards, Devoured pile: 3' }),
      );
      await devour(3);
      expect(pile()[0]).toBe(marketCard(3).id);
      await click(wide ? 'Done' : 'Close');
      expect(
        nemesis.getByRole('button', { name: 'Devour cards, Devoured pile: 4' }),
      ).toBeInTheDocument();
    });

    describe('with two gems of the same cost', () => {
      const costs = [2, 4, 4];
      const message = 'To start, devour one gem from each pile, the most expensive first';
      const drawButton = () => screen.getByRole('button', { name: /^Draw turn/ });

      it.each([
        ['a phone', false],
        ['a wide screen', true],
      ])('must be filled before the first turn, on %s', async (_, wide) => {
        await startWithPile({ wide, costs });
        expect(pile()).toEqual([]);
        expect(status()).toBe(message);
        expect(drawButton()).toBeDisabled();

        await userEvent.click(screen.getAllByRole('button', { name: 'Devour cards' })[0]!);
        await devour(0);
        await devour(0);
        await devour(8);
        expect(pile()).toEqual([marketCard(0).id]);
        await devour(1);
        await devour(2);
        expect(pile()).toEqual([2, 1, 0].map((index) => marketCard(index).id));
        await click(`First: ${marketCard(2).name}`);
        expect(pile()).toEqual([1, 0, 2].map((index) => marketCard(index).id));

        if (!wide) await click('Close');
        expect(status()).toBe('Draw a turn to start playing');
        expect(drawButton()).toBeEnabled();
      });

      it('must be filled again once the last gem is undone', async () => {
        await startWithPile({ wide: true, costs });
        await openDevouring(true);
        for (const index of [0, 1, 2]) await devour(index);
        await click(`Undo: ${marketCard(2).name} is devoured`);
        expect(drawButton()).toBeDisabled();
        expect(status()).toBe(message);
      });
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('needs twelve cards before the first turn in expert mode, on %s', async (_, wide) => {
      await startWithPile({ wide, expert: true });
      const drawButton = () => screen.getByRole('button', { name: /^Draw turn/ });
      expect(pile()).toHaveLength(3);
      expect(status()).toBe('To start, devour cards from any pile: 9 left');
      expect(drawButton()).toBeDisabled();

      await userEvent.click(screen.getAllByRole('button', { name: 'Devour cards' })[0]!);
      for (let n = 0; n < 5; n += 1) await devour(8);
      expect(screen.getByText(/ → devoured pile · 4 left/)).toBeVisible();
      // No damage for an empty pile: the players take their cards from another one.
      expect(battle().market[8]?.count).toBe(0);
      await devour(8);
      expect(screen.queryByRole('button', { name: /^Gravehold suffers/ })).not.toBeInTheDocument();
      expect(pile()).toHaveLength(8);

      for (let n = 0; n < 4; n += 1) await devour(3);
      expect(pile()).toHaveLength(12);
      if (!wide) await click('Close');
      expect(status()).toBe('Draw a turn to start playing');
      expect(drawButton()).toBeEnabled();
      await click(`Undo: ${marketCard(3).name} is devoured`);
      expect(drawButton()).toBeDisabled();
      expect(status()).toBe('To start, devour cards from any pile: 1 left');
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('takes any card first in expert mode, even with a tie, on %s', async (_, wide) => {
      await startWithPile({ wide, expert: true, costs: [2, 4, 4] });
      expect(status()).toBe(
        'To start, devour 12 cards: one gem from each pile first, then any card',
      );
      await userEvent.click(screen.getAllByRole('button', { name: 'Devour cards' })[0]!);
      await devour(8);
      await devour(3);
      expect(pile()).toEqual([marketCard(3).id, marketCard(8).id]);
      expect(screen.getByText(/ → devoured pile \(Last\) · 10 left/)).toBeVisible();
    });

    it('only takes cards on top once it has its first gems', async () => {
      await startWithPile({ wide: true });
      const start = pile();
      await openDevouring(true);
      await devour(3);
      expect(pile()).toEqual([marketCard(3).id, ...start]);
      expect(screen.queryByRole('button', { name: /^(First|Last): / })).not.toBeInTheDocument();
    });

    it('damages Gravehold instead of taking a card from an empty pile', async () => {
      await startWithPile();
      const market = battle().market.map((each, at) => (at === 3 ? { ...each, count: 0 } : each));
      act(() => useGameStore.getState().setBattle({ ...battle(), market }));
      await openDevouring(false);
      await click(`Gravehold suffers 2 damage: ${marketCard(3).name}`);
      expect(battle().graveholdLife).toBe(28);
      expect(pile()).toHaveLength(3);
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])(
      'is filled from the nemesis card that devours, until the next turn, on %s',
      async (_, wide) => {
        await startWithPile({ wide });
        nemesisPlays();
        await click(/^Draw turn/);
        const devourButton = () =>
          screen.queryByRole('button', { name: new RegExp(`^Devour ${marketCard(3).name}, `) });
        expect(devourButton()).not.toBeInTheDocument();
        const buttons = await screen.findAllByRole('button', { name: 'Devour cards' });
        await userEvent.click(buttons[0]!);
        await devour(3);
        expect(pile()[0]).toBe(marketCard(3).id);

        if (!wide) await click('Close');
        await click(/^Draw turn/);
        expect(devourButton()).not.toBeInTheDocument();
      },
    );

    it('shows its cards in order, with their text', async () => {
      await startWithPile({ wide: true });
      await openDevouring(true);
      await devour(3);
      await devour(3);
      await openPile();
      const window = pileWindow();
      expect(window.getAllByRole('listitem')).toHaveLength(4);
      expect(window.getByText('×2')).toBeInTheDocument();
      expect(window.getByText('Last')).toBeInTheDocument();
      expect(window.getByText('First')).toBeInTheDocument();
      const { name, text } = marketCard(3);
      await userEvent.click(window.getByRole('button', { name: new RegExp(name) }));
      expect(window.getByText(text)).toBeInTheDocument();
      expect(window.queryByRole('button', { name: /^Remove/ })).not.toBeInTheDocument();
    });

    it('comes back to the market of a phone once its window is closed', async () => {
      await startWithPile();
      await openDevouring(false);
      await openPile();
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      await click('Close');
      expect(screen.getByRole('dialog', { name: 'Devour cards' })).toBeInTheDocument();
    });

    it('gives its last card to a mage, who can take it in hand', async () => {
      await startWithPile({ wide: true });
      const [id = ''] = pile();
      await userEvent.click(screen.getAllByRole('button', { name: /^Gain a card for/ })[0]!);
      await click(new RegExp(`^Gain ${id}, Devoured pile`));
      expect(battle().mages[0]?.cards.discarded).toEqual([id]);
      expect(pile()).toHaveLength(2);
      await click(`Hand: ${id}`);
      expect(battle().mages[0]?.cards.hand).toContain(id);
      expect(pile()).toHaveLength(2);
    });

    it('loses its last card from its window once the cards of the mages are turned off', async () => {
      await startWithPile({ wide: true, mageCards: false });
      const [, second, third] = pile();
      await openPile();
      await userEvent.click(pileWindow().getByRole('button', { name: /^Remove/ }));
      expect(pile()).toEqual([second, third]);
    });

    it('is missing for the other nemeses', async () => {
      await startGame({ wide: true });
      expect(battle().extraPile).toBeNull();
      expect(screen.queryByRole('button', { name: /devour/i })).not.toBeInTheDocument();
    });
  });

  describe('charges', () => {
    /** A game where the first mage plays, with some charges. */
    const withCharges = async (charges: number, wide = false) => {
      await startGame({ wide });
      act(() =>
        useGameStore.getState().setBattle({
          ...battle(),
          mages: battle().mages.map((mage, seat) => (seat === 0 ? { ...mage, charges } : mage)),
          turnOrder: { deck: [{ kind: 'nemesis' }], drawn: [{ kind: 'player', seat: 0 }] },
        }),
      );
    };
    const charges = () => battle().mages.map((mage) => mage.charges);
    /** The first mage's button; a wide screen shows one for every mage. */
    const button = (name: RegExp) => mages().getAllByRole('button', { name })[0] as HTMLElement;

    it.each([{ wide: false }, { wide: true }])(
      'adds and removes charges (wide screen: $wide)',
      async ({ wide }) => {
        await withCharges(0, wide);
        expect(button(/^Remove 1 charge/)).toHaveAttribute('aria-disabled', 'true');
        await userEvent.click(button(/^Add 1 charge/));
        await userEvent.click(button(/^Add 1 charge/));
        await userEvent.click(button(/^Remove 1 charge/));
        expect(charges()).toEqual([1, 0]);
        expect(mages().getByText('1 of 4 charges')).toBeInTheDocument();
      },
    );

    it.each([{ wide: false }, { wide: true }])(
      'activates a power with all its charges, which empties them (wide screen: $wide)',
      async ({ wide }) => {
        await withCharges(4, wide);
        await userEvent.click(button(/^Activate .* ability$/));
        expect(charges()).toEqual([0, 0]);
        expect(mages().queryByRole('button', { name: /^Activate/ })).not.toBeInTheDocument();
      },
    );

    it('removes a charge from a power that is ready', async () => {
      await withCharges(4);
      await userEvent.click(button(/^Remove 1 charge/));
      expect(charges()).toEqual([3, 0]);
    });

    it('does not activate the power when "+" is tapped once too often', async () => {
      await withCharges(3);
      const add = button(/^Add 1 charge/);
      const tap = (timeStamp: number) => {
        const event = createEvent.click(add);
        Object.defineProperty(event, 'timeStamp', { value: timeStamp });
        fireEvent(add, event);
      };
      tap(1000);
      tap(1200);
      expect(charges()).toEqual([4, 0]);
      tap(1600);
      expect(charges()).toEqual([0, 0]);
    });

    it.each(['phone', 'tablet', 'computer', 'large'] as const)(
      "shows the power's text from its name (%s)",
      async (device) => {
        await withCharges(0, device !== 'phone');
        act(() => setScreen(device));
        expect(screen.queryByText('Do something.')).not.toBeInTheDocument();
        await userEvent.click(button(/^(?!Add|Remove).* ability$/));
        const sheet = within(screen.getByRole('dialog', { name: / ability$/ }));
        expect(sheet.getByText('Do something.')).toBeInTheDocument();
        await userEvent.click(sheet.getByRole('button', { name: 'Close' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(screen.getByRole('heading', { name: 'Game in progress' })).toBeInTheDocument();
      },
    );
  });

  it.each([{ wide: false }, { wide: true }])(
    'says that a nemesis has no life total (wide screen: $wide)',
    async ({ wide }) => {
      const catalog = testCatalog({ nemeses: [lifelessNemesis('the-coven', 5)] });
      await startGame({ wide, catalog });
      const nemesis = within(screen.getByRole('region', { name: 'Nemesis' }));
      expect(nemesis.getByText('Special life')).toBeInTheDocument();
      expect(nemesis.queryByRole('button', { name: /life/ })).not.toBeInTheDocument();
    },
  );

  describe('with the nemesis deck in the app', () => {
    const HAZE = nemesisCard('haze', {
      type: 'minion',
      health: 5,
      shield: 2,
      text: { en: '**Persistent:** Gravehold suffers.' },
    });
    const SKY = nemesisCard('sky', {
      type: 'power',
      power: 2,
      text: { en: '{discard} Spend 5 Æ.\n{power} Unleash twice.' },
    });
    const SKEWER = nemesisCard('skewer', { text: { en: 'Any player suffers 3 damage.' } });
    const catalog = testCatalog({ nemesisCards: [HAZE, SKY, SKEWER] });

    /** A game with haze and sky in play, where the next two turns are a player's and the nemesis's. */
    const playing = async ({ wide = false, tokens = 2 } = {}) => {
      await startGame({ wide, catalog });
      const play = createNemesisPlay([HAZE, SKY, SKEWER]);
      const [haze, sky, ...deck] = play.deck;
      if (!haze || !sky) throw new Error('No cards');
      act(() =>
        useGameStore.getState().setBattle({
          ...battle(),
          nemesisCards: {
            ...play,
            deck,
            inPlay: [haze, { ...sky, tokens }],
          },
          turnOrder: {
            deck: [{ kind: 'nemesis' }, { kind: 'player', seat: 0 }],
            drawn: [{ kind: 'player', seat: 1 }],
          },
        }),
      );
    };
    const cards = () => within(screen.getByRole('list', { name: 'Nemesis cards in play' }));
    const items = () =>
      cards()
        .getAllByRole('listitem')
        .map((item) => within(item).queryByRole('heading')?.textContent ?? 'placeholder');
    const current = () =>
      cards()
        .getAllByRole('listitem')
        .filter((item) => item.getAttribute('aria-current') === 'step')
        .map((item) => within(item).getByRole('heading').textContent);

    it.each([{ wide: false }, { wide: true }])(
      'goes through the cards in order, then reveals the new one (wide screen: $wide)',
      async ({ wide }) => {
        await playing({ wide });
        await click('Draw turn 2 cards left');
        expect(items()).toEqual(['haze', 'sky', 'placeholder']);
        expect(current()).toEqual(['haze']);
        expect(status()).toBe('The nemesis is playing: haze');
        expect(screen.queryByRole('button', { name: /^Draw turn/ })).not.toBeInTheDocument();

        await click('Next card Card 1 of 3');
        expect(current()).toEqual(['sky']);
        expect(cards().getByText('1 power token removed')).toBeInTheDocument();
        expect(cards().getByText('To Discard:')).toBeInTheDocument();
        expect(cards().getByText('Power 2:')).toBeInTheDocument();
        expect(cards().queryByText('Any player suffers 3 damage.')).not.toBeInTheDocument();

        await click('Reveal card Card 2 of 3');
        expect(items()).toEqual(['haze', 'sky', 'skewer']);
        expect(current()).toEqual(['skewer']);
        expect(cards().getByText('Any player suffers 3 damage.')).toBeInTheDocument();

        await click('Draw turn 1 card left');
        expect(battle().nemesisCards?.inPlay.map(({ cardId }) => cardId)).toEqual(['haze', 'sky']);
        expect(status()).toBe('Player 1 is playing');
      },
    );

    it.each([{ wide: false }, { wide: true }])(
      'makes the players resolve a power without tokens (wide screen: $wide)',
      async ({ wide }) => {
        await playing({ wide, tokens: 1 });
        await click(/^Draw turn/);
        await click(/^Next card/);
        expect(cards().getByText('Triggers now!')).toBeInTheDocument();
        expect(cards().getByText('Unleash twice.')).toBeInTheDocument();
        expect(cards().queryByText(/To Discard/)).not.toBeInTheDocument();
        await click('Power done Discard it');
        expect(items()).toEqual(['haze', 'skewer']);
      },
    );

    it.each([{ wide: false }, { wide: true }])(
      'marks the "Immediately" effect of a power as resolved after the turn that reveals it (wide screen: $wide)',
      async ({ wide }) => {
        const rot = nemesisCard('rot', {
          type: 'power',
          power: 3,
          text: { en: '{immediately} Unleash.\n{power} Unleash twice.' },
        });
        await startGame({ wide, catalog: testCatalog({ nemesisCards: [rot] }) });
        act(() =>
          useGameStore.getState().setBattle({
            ...battle(),
            nemesisCards: createNemesisPlay([rot]),
            turnOrder: { deck: [{ kind: 'nemesis' }, { kind: 'nemesis' }], drawn: [] },
          }),
        );
        await click(/^Draw turn/);
        expect(cards().getByText('Immediately:')).toBeInTheDocument();
        expect(cards().queryByText('Resolved')).not.toBeInTheDocument();
        await click(/^Draw turn/);
        expect(cards().getByText('Immediately:')).toBeInTheDocument();
        expect(cards().getByText('Resolved')).toBeInTheDocument();
      },
    );

    it.each([{ wide: false }, { wide: true }])(
      'unleashes three times when the deck is empty (wide screen: $wide)',
      async ({ wide }) => {
        await playing({ wide });
        const { nemesisCards } = battle();
        if (!nemesisCards) throw new Error('No nemesis cards');
        act(() =>
          useGameStore
            .getState()
            .setBattle({ ...battle(), nemesisCards: { ...nemesisCards, deck: [] } }),
        );
        await click(/^Draw turn/);
        await click(/^Next card/);
        await click('Reveal card Card 2 of 3');
        expect(current()).toEqual(['Empty nemesis deck']);
        expect(cards().getByText('Unleash three times.')).toBeInTheDocument();
        await click(/^Draw turn/);
        expect(battle().nemesisCards?.inPlay.map(({ cardId }) => cardId)).toEqual(['haze', 'sky']);
      },
    );

    describe('with a discard pile', () => {
      const AWAKEN = nemesisCard('awaken', { pileEffect: 'return-minion', tier: 2 });
      const VEX = nemesisCard('vex', { pileEffect: 'discard-top', tier: 2 });
      const ENGULF = nemesisCard('engulf', { pileEffect: 'return-attack', tier: 2 });
      const TOPPLE = nemesisCard('topple', { tier: 3 });
      const MITE = nemesisCard('mite', { type: 'minion', health: 9, tier: 2 });
      const all = [HAZE, SKY, SKEWER, AWAKEN, VEX, ENGULF, TOPPLE, MITE];

      /** The nemesis plays next. The discard pile is given the most recent card first. */
      const withPile = async (
        deck: readonly (typeof HAZE)[],
        pile: readonly (typeof HAZE)[],
        wide = false,
      ) => {
        await startGame({ wide, catalog: testCatalog({ nemesisCards: all }) });
        act(() =>
          useGameStore.getState().setBattle({
            ...battle(),
            nemesisCards: {
              ...createNemesisPlay([...pile, ...deck]),
              deck: createNemesisPlay(deck).deck,
              discarded: createNemesisPlay(pile).deck.toReversed(),
            },
            turnOrder: { deck: [{ kind: 'nemesis' }], drawn: [] },
          }),
        );
      };
      const openPile = async () => {
        await click(/^Nemesis cards, /);
        return within(screen.getByRole('dialog', { name: 'Nemesis cards' }));
      };
      type Dialog = Awaited<ReturnType<typeof openPile>>;
      const lines = (dialog: Dialog) =>
        within(dialog.getByRole('region', { name: 'Discard pile' }))
          .getAllByRole('listitem')
          .map((line) => line.textContent);
      const inPlay = () => battle().nemesisCards?.inPlay.map(({ cardId }) => cardId);
      const PILE = [SKEWER, TOPPLE, HAZE, MITE, SKY];

      it('shows the last card of each type in the real order, then every card', async () => {
        await withPile([VEX], PILE);
        const dialog = await openPile();
        expect(lines(dialog)).toEqual([
          'LastITier 1skewer AttackPut back into play',
          '•••1 card',
          '3ITier 1haze MinionPut back into play',
          '•••1 card',
          'FirstITier 1sky PowerPut back into play',
        ]);
        await click('Show all (2 more)');
        expect(dialog.getAllByRole('button', { name: /^Put .* back into play$/ })).toHaveLength(5);
        await click('Show less');
        expect(dialog.queryByText('topple')).not.toBeInTheDocument();
      });

      it('shows every card at once on a wide screen', async () => {
        await withPile([VEX], PILE, true);
        const dialog = await openPile();
        expect(lines(dialog)).toHaveLength(5);
        expect(screen.queryByRole('button', { name: /^Show all/ })).not.toBeInTheDocument();
      });

      it('says which types are missing, and only "Last" for a single card', async () => {
        await withPile([VEX], [SKEWER]);
        const dialog = await openPile();
        expect(dialog.getByText('Last')).toBeInTheDocument();
        expect(dialog.queryByText('First')).not.toBeInTheDocument();
        expect(dialog.getByText('No minion · No power')).toBeInTheDocument();
      });

      it('opens a card in its place, and puts it back into play from there', async () => {
        await withPile([VEX], PILE);
        const dialog = await openPile();
        await userEvent.click(dialog.getByRole('button', { name: /haze/, expanded: false }));
        expect(dialog.getByText('Persistent:')).toBeInTheDocument();
        await click('Put haze back into play');
        expect(inPlay()).toEqual(['haze']);
        expect(battle().nemesisCards?.inPlay[0]).toMatchObject({ life: 5, shield: 2 });
      });

      it('discards the top card of the deck, until the deck is empty', async () => {
        await withPile([VEX], []);
        const dialog = await openPile();
        expect(dialog.getByText('No card discarded yet')).toBeInTheDocument();
        await click('Discard the top card');
        expect(dialog.getByText('vex')).toBeInTheDocument();
        expect(dialog.getByText('Empty nemesis deck')).toBeInTheDocument();
        expect(
          dialog.queryByRole('button', { name: 'Discard the top card' }),
        ).not.toBeInTheDocument();
      });

      describe.each([{ wide: false }, { wide: true }])('and its deck (wide: $wide)', ({ wide }) => {
        const deckLines = (dialog: Dialog) =>
          within(dialog.getByRole('region', { name: 'Nemesis deck' }))
            .getAllByRole('listitem')
            .map((line) => line.textContent);
        const deck = () => battle().nemesisCards?.deck.map(({ cardId }) => cardId);

        it('looks at the next two cards and changes their order', async () => {
          await withPile([VEX, MITE, TOPPLE, AWAKEN, ENGULF], [], wide);
          const dialog = await openPile();
          expect(deckLines(dialog)[0]).toMatch(/^Next.*Tier 2Hidden/);
          expect(deckLines(dialog)[2]).toBe('•••2 cards');
          await click('Show this card: card 1');
          await click('Show this card: card 2');
          await click('Move up: mite');
          expect(deck()).toEqual(['mite', 'vex', 'topple', 'awaken', 'engulf']);
          expect(deckLines(dialog)[0]).toMatch(/^Next.*mite Minion/);
          await userEvent.click(dialog.getByRole('button', { name: /mite Minion/ }));
          expect(dialog.getByRole('button', { name: 'Move down: mite' })).toBeInTheDocument();
        });

        it('puts the bottom cards on top, without showing them', async () => {
          await withPile([VEX, MITE, TOPPLE, AWAKEN], [], wide);
          const dialog = await openPile();
          await click('Put on top of the deck: card 4');
          await click('Put on top of the deck: card 4');
          expect(deck()).toEqual(['topple', 'awaken', 'vex', 'mite']);
          expect(dialog.queryByText('topple')).not.toBeInTheDocument();
        });

        it('puts a card in play on top, whose name then waits in the place of the new card', async () => {
          await withPile([MITE, VEX], [HAZE, SKY], wide);
          await openPile();
          await click('Put haze back into play');
          await click('Put sky back into play');
          await click('Put on top of the deck: haze');
          expect(inPlay()).toEqual(['sky']);
          expect(deck()).toEqual(['haze', 'mite', 'vex']);
          await click('Close');
          await click(/^Draw turn/);
          expect(cards().getByText('New card: haze')).toBeInTheDocument();
        });

        it('cancels the new power or attack during the nemesis turn', async () => {
          const rot = nemesisCard('rot', {
            type: 'power',
            power: 3,
            text: { en: '{power} Unleash.' },
          });
          all.push(rot);
          await withPile([rot, VEX], [], wide);
          act(() =>
            useGameStore.getState().setBattle({
              ...battle(),
              turnOrder: { deck: [{ kind: 'nemesis' }, { kind: 'nemesis' }], drawn: [] },
            }),
          );
          for (const name of ['rot', 'vex']) {
            await click(/^Draw turn/);
            const dialog = await openPile();
            const section = dialog.getByRole('region', { name: 'Nemesis cards in play' });
            expect(within(section).queryByRole('button', { name: /^Put/ })).not.toBeInTheDocument();
            await click(`Discard ${name}`);
            expect(inPlay()).toEqual([]);
            expect(lines(dialog)[0]).toContain(name);
            await click('Close');
          }
          await click('Undo: Nemesis card discarded (vex)');
          expect(current()).toEqual(['vex']);
        });

        it('discards a power without a printed cost between two nemesis turns', async () => {
          const rot = nemesisCard('rot', {
            type: 'power',
            power: 3,
            text: { en: '{power} Unleash.' },
          });
          all.push(rot);
          await withPile([VEX], [rot, HAZE], wide);
          await openPile();
          await click('Put rot back into play');
          await click('Put haze back into play');
          expect(screen.queryByRole('button', { name: 'Discard haze' })).not.toBeInTheDocument();
          await click('Discard rot');
          expect(inPlay()).toEqual(['haze']);
        });

        it('shows the minions in play during the nemesis turn, without any action', async () => {
          await withPile([MITE, VEX], [HAZE], wide);
          await openPile();
          await click('Put haze back into play');
          await click('Close');
          await click(/^Draw turn/);
          await click(/^Reveal card/);
          const dialog = await openPile();
          const section = within(dialog.getByRole('region', { name: 'Nemesis cards in play' }));
          expect(section.getAllByRole('listitem').map((line) => line.textContent)).toEqual([
            expect.stringContaining('haze'),
            expect.stringContaining('mite'),
          ]);
          expect(section.queryByRole('button', { name: /^(Put|Discard)/ })).not.toBeInTheDocument();
          await userEvent.click(section.getByRole('button', { name: /haze/ }));
          expect(section.getByText('Persistent:')).toBeInTheDocument();
        });

        it('has no card in play when the deck is empty', async () => {
          await withPile([], [], wide);
          await click(/^Draw turn/);
          const dialog = await openPile();
          expect(
            dialog.queryByRole('region', { name: 'Nemesis cards in play' }),
          ).not.toBeInTheDocument();
        });
      });

      it('says that a card was discarded, even when it goes to the bottom of the deck', async () => {
        const scourge = nemesisCard('scourge', { tier: 3, toDeckBottom: 'discarded' });
        all.push(scourge);
        await withPile([VEX, scourge, MITE], []);
        await click(/^Draw turn/);
        await click('Discard the top card');
        expect(cards().getByText('Discarded:').parentElement).toHaveTextContent('scourge III');
        expect(battle().nemesisCards?.deck.map(({ cardId }) => cardId)).toEqual([
          'mite',
          'scourge',
        ]);
      });

      it('closes with the back button, without leaving the game', async () => {
        await withPile([VEX], PILE);
        await openPile();
        act(() => window.history.back());
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(screen.getByRole('heading', { name: 'Game in progress' })).toBeInTheDocument();
      });

      it.each([{ wide: false }, { wide: true }])(
        'brings back the last minion or attack from the card that says it, once (wide screen: $wide)',
        async ({ wide }) => {
          await withPile([AWAKEN, ENGULF], PILE, wide);
          await click(/^Draw turn/);
          await click('Put haze back into play');
          expect(inPlay()).toEqual(['awaken', 'haze']);
          expect(cards().getByText('Persistent:')).toBeInTheDocument();
          expect(screen.queryByRole('button', { name: /back into play$/ })).not.toBeInTheDocument();

          await click(/^Draw turn/);
          await click(/^Reveal card/);
          // Awaken is the most recent attack now.
          await click('Put awaken back into play');
          expect(inPlay()).toEqual(['haze', 'engulf', 'awaken']);
        },
      );

      it('applies the "Immediately" effect of a minion brought back', async () => {
        const engine = nemesisCard('engine', {
          type: 'minion',
          text: { en: '{immediately} Set its life.' },
        });
        all.push(engine);
        await withPile([AWAKEN], [engine]);
        await click(/^Draw turn/);
        await click('Put engine back into play');
        expect(cards().getByText('Immediately:')).toBeInTheDocument();
        expect(cards().queryByText('Resolved')).not.toBeInTheDocument();
      });

      it.each([{ wide: false }, { wide: true }])(
        'resolves an attack brought back after the card that did it (wide screen: $wide)',
        async ({ wide }) => {
          await withPile([ENGULF, TOPPLE], [VEX], wide);
          await click(/^Draw turn/);
          await click('Put vex back into play');
          expect(items()).toEqual(['engulf', 'vex']);
          expect(current()).toEqual(['engulf']);
          const [engulf, vex] = cards()
            .getAllByRole('listitem')
            .map((item) => item.firstElementChild);
          expect(engulf).toHaveClass('border-violet-400');
          expect(vex).not.toHaveClass('border-violet-400');
          // Its own button belongs to the active card only.
          const vexButton = () => screen.queryByRole('button', { name: 'Discard the top card' });
          expect(vexButton()).not.toBeInTheDocument();
          expect(screen.queryByRole('button', { name: /^Draw turn/ })).not.toBeInTheDocument();

          await click('Next card Card 1 of 2');
          expect(current()).toEqual(['vex']);
          expect(vexButton()).toBeInTheDocument();
          expect(screen.getByRole('button', { name: /^Draw turn/ })).toBeInTheDocument();
        },
      );

      it('has no button when there is nothing to bring back', async () => {
        await withPile([AWAKEN], [SKEWER]);
        await click(/^Draw turn/);
        expect(current()).toEqual(['awaken']);
        expect(screen.queryByRole('button', { name: /back into play$/ })).not.toBeInTheDocument();
      });

      it('discards the top cards from the card that says it, with their tiers', async () => {
        await withPile([VEX, MITE, TOPPLE], []);
        await click(/^Draw turn/);
        await click('Discard the top card');
        await click('Discard the top card');
        expect(battle().nemesisCards?.discarded.map(({ cardId }) => cardId)).toEqual([
          'mite',
          'topple',
        ]);
        expect(cards().getByText('Discarded:').parentElement).toHaveTextContent(
          'Discarded:mite IITier 2topple IIITier 3',
        );
        expect(screen.getByRole('button', { name: 'Discard the top card' })).toBeDisabled();
      });
    });

    describe('when a mage is open on a phone, during the nemesis turn', () => {
      const openMage = async () => {
        await playing();
        await click('Draw turn 2 cards left');
        const [mage] = mages().getAllByRole('button', { expanded: false });
        await userEvent.click(mage as HTMLElement);
      };
      const text = () => cards().queryByText('Persistent:');

      it('reduces the cards, and keeps the place of the new one', async () => {
        await openMage();
        expect(text()).not.toBeInTheDocument();
        expect(cards().getAllByRole('listitem')).toHaveLength(3);
        expect(cards().getByText('New card')).toBeInTheDocument();
        await click('Remove 1 life from haze');
        expect(battle().nemesisCards?.inPlay[0]).toMatchObject({ life: 4 });
      });

      it('does not discard a power', async () => {
        await openMage();
        await click(/^sky/);
        expect(screen.getByRole('dialog', { name: 'Nemesis card' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Discard sky' })).not.toBeInTheDocument();
      });

      it('gives the room back to the nemesis with a tap on its name', async () => {
        await openMage();
        const nemesis = within(screen.getByRole('region', { name: 'Nemesis' }));
        await userEvent.click(nemesis.getByRole('button', { expanded: false }));
        expect(text()).toBeInTheDocument();
        expect(current()).toEqual(['haze']);
      });

      it('shows the next card in full', async () => {
        await openMage();
        await click('Next card Card 1 of 3');
        expect(current()).toEqual(['sky']);
        expect(mages().queryByRole('button', { expanded: true })).not.toBeInTheDocument();
      });
    });

    it("changes a minion's life from its tile on a phone, and opens its card", async () => {
      await playing();
      await click('Remove 1 life from haze');
      expect(cards().getByText('4 life')).toBeInTheDocument();
      await click(/^haze/);
      const sheet = within(screen.getByRole('dialog', { name: 'Nemesis card' }));
      expect(sheet.getByText('Persistent:')).toBeInTheDocument();
      expect(sheet.queryByRole('button', { name: 'Discard haze' })).not.toBeInTheDocument();
      await userEvent.click(sheet.getByRole('button', { name: 'Remove 1 shield from haze' }));
      expect(battle().nemesisCards?.inPlay[0]).toMatchObject({ life: 4, shield: 1 });
    });

    it('discards a power from its card on a phone', async () => {
      await playing();
      await click(/^sky/);
      await click('Discard sky');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(battle().nemesisCards?.inPlay.map(({ cardId }) => cardId)).toEqual(['haze']);
    });

    it.each([{ wide: false }, { wide: true }])(
      'never offers to discard a power that does not say how (wide screen: $wide)',
      async ({ wide }) => {
        const rot = nemesisCard('rot', {
          type: 'power',
          power: 3,
          text: { en: '{power} Unleash twice.' },
        });
        await startGame({ wide, catalog: testCatalog({ nemesisCards: [rot] }) });
        const play = createNemesisPlay([rot]);
        act(() =>
          useGameStore.getState().setBattle({
            ...battle(),
            nemesisCards: { ...play, deck: [], inPlay: play.deck },
          }),
        );
        if (!wide) await click(/^rot/);
        expect(screen.queryByRole('button', { name: 'Discard rot' })).not.toBeInTheDocument();
        // Its tokens can still be changed.
        await click('Remove 1 power token from rot');
        expect(battle().nemesisCards?.inPlay[0]).toMatchObject({ tokens: 2 });
      },
    );

    it('closes a card with its button or the back button, without leaving the game', async () => {
      await playing();
      await click(/^sky/);
      await click('Close');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await click(/^sky/);
      act(() => window.history.back());
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(screen.getByRole('heading', { name: 'Game in progress' })).toBeInTheDocument();
      act(() => window.history.back());
      expect(await screen.findByRole('button', { name: /^Continue/ })).toBeEnabled();
    });

    it("changes a power's tokens on a wide screen, even during the nemesis turn", async () => {
      await playing({ wide: true });
      const tokens = () => battle().nemesisCards?.inPlay[1]?.tokens;
      await click('Add 1 power token to sky');
      expect(tokens()).toBe(3);
      await click(/^Draw turn/);
      await click('Remove 1 power token from sky');
      expect(tokens()).toBe(2);
      await click(/^Next card/);
      expect(tokens()).toBe(1);
      await click('Remove 1 power token from sky');
      expect(cards().getByText('Triggers now!')).toBeInTheDocument();
      await click('Add 1 power token to sky');
      expect(cards().queryByText('Triggers now!')).not.toBeInTheDocument();
    });

    it('discards a power directly on a wide screen, but not during the nemesis turn', async () => {
      await playing({ wide: true });
      expect(screen.getByRole('button', { name: 'Discard sky' })).toBeInTheDocument();
      await click(/^Draw turn/);
      expect(screen.queryByRole('button', { name: 'Discard sky' })).not.toBeInTheDocument();
    });

    it.each([{ wide: false }, { wide: true }])(
      'starts a game with the deck built from the owned cards (wide screen: $wide)',
      async ({ wide }) => {
        await startGame({ wide, catalog: testCatalog({ nemesisCards: basicNemesisCards() }) });
        expect(
          screen.getByRole('img', { name: 'Nemesis deck: tier 1, 15 cards left' }),
        ).toBeInTheDocument();
      },
    );

    it('shows the deck going down, until it is empty', async () => {
      await playing();
      expect(
        screen.getByRole('img', { name: 'Nemesis deck: tier 1, 1 card left' }),
      ).toBeInTheDocument();
      await click(/^Draw turn/);
      await click(/^Next card/);
      await click(/^Reveal card/);
      expect(screen.getByRole('img', { name: 'Empty nemesis deck' })).toBeInTheDocument();
    });

    it('asks for the physical deck when the app cannot build one', async () => {
      await startGame();
      expect(screen.getByText('Use your own nemesis deck')).toBeInTheDocument();
    });

    describe('turned off in Settings', () => {
      const catalog = testCatalog({ nemesisCards: basicNemesisCards() });
      const nemesisTurn = async () => {
        while (!/^The nemesis is playing/.test(status() ?? '')) await click(/^Draw turn/);
      };

      it.each([{ wide: false }, { wide: true }])(
        'has nothing to resolve during the nemesis turn (wide screen: $wide)',
        async ({ wide }) => {
          await startGame({ wide, nemesisCards: false, catalog });
          await nemesisTurn();
          expect(screen.getByText('Use your own nemesis deck')).toBeInTheDocument();
          expect(screen.queryByRole('img', { name: /nemesis deck/i })).toBeNull();
          expect(screen.queryByRole('list', { name: 'Nemesis cards in play' })).toBeNull();
          const { drawn } = battle().turnOrder;
          await click(/^Draw turn/);
          expect(battle().turnOrder.drawn).not.toEqual(drawn);
          expect(battle().nemesisCards).toMatchObject({ turn: null, inPlay: [] });
          expect(battle().nemesisCards?.deck).toHaveLength(15);
        },
      );

      it('can change during a game, which keeps its nemesis deck', async () => {
        await startGame({ catalog });
        await nemesisTurn();
        act(() => usePreferencesStore.getState().setNemesisCards(false));
        expect(screen.getByText('Use your own nemesis deck')).toBeInTheDocument();
        await click(/^Draw turn/);
        act(() => usePreferencesStore.getState().setNemesisCards(true));
        expect(screen.getByRole('img', { name: /^Nemesis deck: tier 1/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^Draw turn/ })).toBeInTheDocument();
      });
    });
  });

  describe('breaches', () => {
    /** Starts a game and draws turns until a player has theirs. */
    const playing = async () => {
      await startGame();
      while (!/^Player/.test(status() ?? '')) await click(/^Draw turn/);
      const seat = Number(/\d/.exec(status() ?? '')?.[0]) - 1;
      return { seat, breach: (index: number) => battle().mages[seat]?.breaches[index] };
    };
    const rings = (seat: number) => {
      const item = mages()
        .getAllByRole('list', { name: 'Breaches' })
        .map((list) => within(list));
      return item[seat]!;
    };

    it('focuses a breach with two taps, which lowers its cost and makes it glow', async () => {
      const { breach } = await playing();
      expect(screen.getByRole('button', { name: /^Breach II: Closed.*5/ })).toBeInTheDocument();
      await click(/^Breach II:/);
      expect(screen.queryByRole('button', { name: /^Breach III:/ })).not.toBeInTheDocument();
      await click(/^Focus breach II 2/);
      expect(breach(1)).toMatchObject({ quarterTurns: 1, opened: false });
      const focused = screen.getByRole('button', {
        name: /^Breach II: Closed, focused this turn.*4/,
      });
      expect(focused).toHaveFocus();
      expect(screen.getByRole('button', { name: /^Breach III:/ })).toBeInTheDocument();
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('shows only the breaches that the mage has on %s', async (_, wide) => {
      const catalog = testCatalog();
      await startGame({
        wide,
        catalog: {
          ...catalog,
          mages: catalog.mages.map((mage) => ({
            ...mage,
            breaches: ['none', 'open', 'none', 'left'],
          })),
        },
      });
      for (const list of mages().getAllByRole('list', { name: 'Breaches' })) {
        expect(within(list).getAllByRole('listitem')).toHaveLength(2);
        expect(within(list).getByText('Breach II: Open')).toBeInTheDocument();
        expect(within(list).getByText('Breach IV: Closed')).toBeInTheDocument();
      }
    });

    it('goes back to the breaches with another tap, without changing anything', async () => {
      await playing();
      const before = battle();
      await click(/^Breach II:/);
      await click(/^Breach II:/);
      expect(screen.getByRole('button', { name: /^Breach IV:/ })).toBeInTheDocument();
      expect(battle()).toBe(before);
    });

    it('opens a breach, which then can only be destroyed', async () => {
      const { breach } = await playing();
      await click(/^Breach III:/);
      await click(/^Open breach III 9/);
      expect(breach(2)?.opened).toBe(true);
      await click('Breach III: Open');
      expect(screen.queryByRole('button', { name: /^Focus/ })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Destroy breach III' })).toBeInTheDocument();
    });

    it('only offers to open a breach in its last position', async () => {
      await playing();
      for (let turn = 0; turn < 3; turn++) {
        await click(/^Breach II:/);
        await click(/^Focus breach II/);
      }
      await click(/^Breach II:/);
      expect(screen.queryByRole('button', { name: /^Focus/ })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Open breach II 2/ })).toBeInTheDocument();
    });

    it('destroys a breach, which then has no action left', async () => {
      const { breach } = await playing();
      await click('Breach I: Open');
      await click('Destroy breach I');
      expect(breach(0)?.destroyed).toBe(true);
      const destroyed = screen.getByRole('button', { name: 'Breach I: Destroyed' });
      expect(destroyed).toHaveFocus();
      expect(destroyed).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(destroyed);
      expect(screen.getByRole('button', { name: /^Breach II:/ })).toBeInTheDocument();
    });

    it('keeps the glow of every mage on their line, until the next turn', async () => {
      await playing();
      await click(/^Breach II:/);
      await click(/^Focus/);
      const other = mages()
        .getAllByRole('button', { expanded: false })
        .find(({ textContent }) => !/Breach/.test(textContent));
      if (!other) throw new Error('No other mage');
      await userEvent.click(other);
      // The other mage is open now: whoever plays is reduced, and still glows.
      expect(rings(0).getByText('Breach II: Closed, focused this turn')).toBeInTheDocument();
      await click(/^Breach III:/);
      await click(/^Focus/);
      expect(rings(1).getByText('Breach III: Closed, focused this turn')).toBeInTheDocument();
      await click(/^Draw turn/);
      expect(screen.queryByText(/focused this turn/)).not.toBeInTheDocument();
    });

    const firstMage = () =>
      within(mages().getAllByRole('list', { name: 'Breaches' })[0] as HTMLElement);

    it.each([
      { players: 3, screen: 'computer' },
      { players: 4, screen: 'large' },
    ] as const)(
      'shows every action when there is room ($players players, $screen)',
      async ({ players, screen: size }) => {
        await startGame({ players });
        act(() => setScreen(size));
        const press = (name: RegExp | string) =>
          userEvent.click(firstMage().getByRole('button', { name }));
        await press(/^Focus breach III/);
        await press('Destroy breach IV');
        expect(battle().mages[0]?.breaches[2]?.quarterTurns).toBe(1);
        expect(battle().mages[0]?.breaches[3]?.destroyed).toBe(true);
        expect(firstMage().queryByRole('button', { name: /breach IV/ })).not.toBeInTheDocument();
        expect(firstMage().queryByRole('button', { name: /^Breach/ })).not.toBeInTheDocument();
      },
    );

    it('keeps destroying a breach behind a click on it with four mages on a small computer', async () => {
      await startGame({ players: 4 });
      act(() => setScreen('computer'));
      const press = (name: RegExp | string) =>
        userEvent.click(firstMage().getByRole('button', { name }));
      await press(/^Focus breach III/);
      await press(/^Open breach II /);
      expect(battle().mages[0]?.breaches.map((breach) => breach?.opened)).toEqual([
        true,
        true,
        false,
        false,
      ]);
      expect(screen.queryByRole('button', { name: /^Destroy/ })).not.toBeInTheDocument();
      await press(/^Breach III:/);
      await press('Destroy breach III');
      expect(battle().mages[0]?.breaches[2]?.destroyed).toBe(true);
    });
  });

  describe('cards of the mages', () => {
    const cardsOf = (seat: number) => battle().mages[seat]!.cards;
    const sheet = () => within(screen.getByRole('dialog'));
    const section = (name: string) => within(sheet().getByRole('region', { name }));
    const deckButtons = () => screen.getAllByRole('button', { name: /^Cards of .+ in the deck$/ });

    /** Opens the first mage of the phone, whose hand is only shown then. */
    const openFirstMage = async () => {
      const [line] = mages().getAllByRole('button', { expanded: false });
      await userEvent.click(line as HTMLElement);
    };

    it('shows the hand of the open mage by name on a phone, with the deck as an icon', async () => {
      await startGame();
      expect(screen.queryByRole('list', { name: 'Hand' })).toBeNull();
      await openFirstMage();
      const hand = within(screen.getByRole('list', { name: 'Hand' }));
      expect(hand.getAllByRole('button').map(({ textContent }) => textContent.trim())).toEqual([
        'Spark',
        '4 Crystal',
      ]);
      expect(deckButtons()).toHaveLength(1);
      expect(deckButtons()[0]).toHaveTextContent(/^$/);
    });

    it('shows the hand of every mage on a wide screen, with the size of their deck', async () => {
      await startGame({ wide: true });
      expect(screen.getAllByRole('list', { name: 'Hand' })).toHaveLength(2);
      expect(deckButtons().map(({ textContent }) => textContent)).toEqual(['5', '5']);
    });

    it('opens the card that was tapped, with its text', async () => {
      await startGame();
      await openFirstMage();
      await click('4 Crystal');
      expect(sheet().getByRole('button', { name: /^Crystal/ })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(sheet().getByText(/^Gain/)).toBeInTheDocument();
      await userEvent.click(sheet().getByRole('button', { name: /^Spark/ }));
      expect(sheet().queryByText(/^Gain/)).toBeNull();
      expect(sheet().getByText(/Deal 1 damage/)).toBeInTheDocument();
    });

    it('plays a turn: discards, then draws up to 5 cards', async () => {
      await startGame({ wide: true });
      await userEvent.click(deckButtons()[0]!);
      const refill = sheet().getByRole('button', { name: 'End of turn: draw up to 5 cards' });
      expect(refill).toBeDisabled();

      await click('Discard: Spark');
      for (let left = 4; left > 0; left -= 1) await click('Discard: Crystal');
      expect(section('Hand').getByText('No card in hand')).toBeInTheDocument();
      expect(section('Discard pile').getAllByRole('listitem')).toHaveLength(5);

      await userEvent.click(refill);
      expect(cardsOf(0)).toMatchObject({ deck: [], hand: { length: 5 } });
      expect(section('Deck').getByText(/turns the discard pile over/)).toBeInTheDocument();

      await click('Take back in hand: Spark');
      expect(cardsOf(0).hand).toHaveLength(6);
      await click('Draw a card');
      expect(cardsOf(0)).toMatchObject({ discarded: [], hand: { length: 7 } });
    });

    /** Changes the cards of a mage. */
    const setCards = (seat: number, change: Partial<MageCards>) =>
      act(() => {
        const changed = battle().mages.map((state, at) =>
          at === seat ? { ...state, cards: { ...state.cards, ...change } } : state,
        );
        useGameStore.getState().setBattle({ ...battle(), mages: changed });
      });

    it('destroys a card in hand or in the discard pile', async () => {
      await startGame({ wide: true });
      await userEvent.click(deckButtons()[0]!);
      const { hand } = cardsOf(0);

      await click('Discard: Spark');
      await click('Destroy: Crystal');
      expect(cardsOf(0)).toMatchObject({ hand: { length: hand.length - 2 }, discarded: ['Spark'] });
      await click('Destroy: Spark');
      expect(cardsOf(0).discarded).toEqual([]);
    });

    describe('shuffled', () => {
      const SHUFFLE = 'Shuffle into the deck: Discard pile';

      it('shuffles the discard pile into the deck, hides its cards, and undoes it', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: ['Crystal', 'Crystal'], discarded: ['Spark', 'Crystal'] });
        await userEvent.click(deckButtons()[0]!);
        await click('Show this card: card 1');
        await click(SHUFFLE);
        expect(cardsOf(0)).toMatchObject({ deck: { length: 4 }, discarded: [] });
        expect(cardsOf(0).deck).toContain('Spark');
        // The card looked at may be anywhere now.
        expect(section('Deck').queryByRole('button', { name: /^Discard/ })).toBeNull();
        expect(section('Deck').getByText('Hidden')).toBeInTheDocument();

        await userEvent.keyboard('{Escape}');
        await click(/^Undo: .+ shuffles their discard pile into their deck$/);
        expect(cardsOf(0)).toMatchObject({
          deck: ['Crystal', 'Crystal'],
          discarded: ['Spark', 'Crystal'],
        });
      });

      it('cannot be used without any card in the deck nor in the discard pile', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: [], discarded: [] });
        await userEvent.click(deckButtons()[0]!);
        expect(sheet().getByRole('button', { name: SHUFFLE })).toBeDisabled();
      });
    });

    describe('looked at in the deck', () => {
      const show = (n: number) => click(`Show this card: card ${String(n)}`);
      const inDeck = (name: string) => section('Deck').getByRole('button', { name });

      it('shows the next card with its text, and leaves it on top', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: ['Spark', 'Crystal'] });
        const before = battle();
        await userEvent.click(deckButtons()[0]!);
        expect(section('Deck').getByText('Hidden')).toBeInTheDocument();
        await show(1);
        expect(section('Deck').getByText(/Deal 1 damage/)).toBeInTheDocument();
        expect(battle()).toEqual(before);
        expect(screen.queryByRole('button', { name: /^Undo:/ })).toBeNull();

        // Hidden again the next time.
        await userEvent.keyboard('{Escape}');
        await userEvent.click(deckButtons()[0]!);
        expect(section('Deck').queryByText(/Deal 1 damage/)).toBeNull();
      });

      it('discards or destroys any of the cards shown, and undoes it', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: ['Spark', 'Crystal', 'Spark'] });
        await userEvent.click(deckButtons()[0]!);
        await show(1);
        await show(2);
        await userEvent.click(inDeck('Discard: Crystal'));
        expect(cardsOf(0)).toMatchObject({ deck: ['Spark', 'Spark'], discarded: ['Crystal'] });
        // The card that comes in its place is not shown.
        expect(section('Deck').getAllByRole('button', { name: /^Discard/ })).toHaveLength(1);
        await userEvent.click(inDeck('Destroy: Spark'));
        expect(cardsOf(0)).toMatchObject({ deck: ['Spark'], discarded: ['Crystal'] });

        await userEvent.keyboard('{Escape}');
        await click(/^Undo: .+ destroys Spark$/);
        await click(/^Undo: .+ discards Crystal from the deck$/);
        expect(cardsOf(0).deck).toEqual(['Spark', 'Crystal', 'Spark']);
      });

      it('hides the next card again once the one shown is drawn', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: ['Spark', 'Crystal'] });
        await userEvent.click(deckButtons()[0]!);
        await show(1);
        await click('Draw a card');
        expect(section('Deck').queryByRole('button', { name: /^Discard/ })).toBeNull();
        expect(section('Deck').getByText('Hidden')).toBeInTheDocument();
      });

      it('shows 4 cards at most, and turns the discard pile over when the deck is too small', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: ['Spark'], discarded: Array<string>(5).fill('Crystal') });
        await userEvent.click(deckButtons()[0]!);
        await show(1);
        expect(cardsOf(0).discarded).toHaveLength(5);
        await show(2);
        expect(cardsOf(0)).toMatchObject({ deck: { length: 6 }, discarded: [] });
        await show(3);
        await show(4);
        expect(sheet().queryByRole('button', { name: /^Show this card/ })).toBeNull();

        await userEvent.keyboard('{Escape}');
        await click(/^Undo: Discard pile turned over/);
        expect(cardsOf(0)).toMatchObject({ deck: ['Spark'], discarded: { length: 5 } });
      });

      it('shows no card when there is none', async () => {
        await startGame({ wide: true });
        setCards(0, { deck: [] });
        await userEvent.click(deckButtons()[0]!);
        expect(sheet().queryByRole('button', { name: /^Show this card/ })).toBeNull();
      });
    });

    describe('revealed on top of every deck', () => {
      const revealing = (id: string, type: 'gem' | 'spell') => ({
        ...card(id, type, 3),
        revealsEveryDeck: true,
      });
      const catalog = testCatalog({
        cards: [...fullCardPool(), revealing('Pearl', 'gem'), revealing('Rift', 'spell')],
      });
      const REVEAL = 'Reveal the top card of each deck';
      const lines = () => sheet().getAllByRole('listitem', { name: /./ });
      const dialogTitled = (name: string | RegExp) => screen.findByRole('dialog', { name });

      it('reveals one card per player from the card in hand, then goes back to it', async () => {
        await startGame({ catalog });
        setCards(0, { hand: ['Pearl'], deck: ['Spark', 'Crystal'] });
        setCards(1, { deck: ['Crystal', 'Spark'] });
        await openFirstMage();
        await click('Pearl');
        await click(REVEAL);
        await dialogTitled('Top card of each deck');
        expect(lines()).toHaveLength(2);
        expect(lines()[0]).toHaveTextContent(/Spark/);

        await click('Discard: Spark');
        expect(lines()[0]).toHaveTextContent('Spark → discard pile');
        expect(within(lines()[0] as HTMLElement).queryByRole('button')).toBeNull();
        expect(cardsOf(0)).toMatchObject({ deck: ['Crystal'], discarded: ['Spark'] });
        expect(cardsOf(1).deck).toEqual(['Crystal', 'Spark']);

        await click('Done');
        await dialogTitled(/^Cards of/);
        expect(sheet().getByText('Pearl text')).toBeInTheDocument();
      });

      it('turns the discard pile over for an empty deck, and says when no card is left', async () => {
        await startGame({ catalog, wide: true });
        setCards(0, { hand: ['Pearl'], deck: [], discarded: ['Crystal', 'Spark'] });
        setCards(1, { deck: [], discarded: [] });
        await click('Pearl');
        await click(REVEAL);
        await dialogTitled('Top card of each deck');
        expect(lines()[0]).toHaveTextContent(/Spark/);
        expect(lines()[1]).toHaveTextContent('No card left to draw');
        expect(cardsOf(0)).toMatchObject({ deck: ['Spark', 'Crystal'], discarded: [] });
      });

      it('reveals them from a prepped spell too, and goes back to the table', async () => {
        await startGame({ catalog });
        setCards(0, { prepped: [{ cardId: 'Rift', breaches: [0] }] });
        await openFirstMage();
        await click(/^Breach I: .+ holds Rift$/);
        await click(REVEAL);
        await dialogTitled('Top card of each deck');
        await click('Done');
        expect(screen.queryByRole('dialog')).toBeNull();
      });

      it('does not offer it for other cards', async () => {
        await startGame({ catalog });
        await openFirstMage();
        await click('4 Crystal');
        expect(sheet().queryByRole('button', { name: REVEAL })).toBeNull();
      });
    });

    describe('prepped and cast', () => {
      /** Gives spells to the first mage, whose breach III is open. */
      const withSpells = (hand: string[], prepped: MageCards['prepped'], ...open: number[]) =>
        act(() => {
          const [first, ...others] = battle().mages;
          if (!first) throw new Error('No mage');
          const breaches = first.breaches.map((breach, index) =>
            breach && [2, ...open].includes(index) ? { ...breach, opened: true } : breach,
          );
          const cards = { ...first.cards, hand, prepped };
          useGameStore
            .getState()
            .setBattle({ ...battle(), mages: [{ ...first, breaches, cards }, ...others] });
        });
      const spark = (breach: number) => ({ cardId: 'Spark', breaches: [breach] as const });
      const firstBreaches = () =>
        within(mages().getAllByRole('list', { name: 'Breaches' })[0] as HTMLElement);
      const press = (name: RegExp | string) =>
        userEvent.click(firstBreaches().getByRole('button', { name }));

      it('preps the spell picked in the hand with two taps, even to a closed breach', async () => {
        await startGame();
        await openFirstMage();
        await click('Spark');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByText(/Deal 1 damage/)).toBeInTheDocument();
        expect(firstBreaches().getAllByText('Prep here')).toHaveLength(4);

        await press(/^Breach IV: Closed/);
        expect(cardsOf(0).prepped).toEqual([spark(3)]);
        expect(cardsOf(0).hand).not.toContain('Spark');
        expect(screen.queryByText('Prep here')).toBeNull();
        expect(screen.queryByText(/Deal 1 damage/)).toBeNull();
        expect(
          firstBreaches().getByRole('button', { name: 'Breach IV: Closed, holds Spark' }),
        ).toHaveFocus();
      });

      it('stops prepping with another tap on the spell, or with the close button', async () => {
        await startGame();
        await openFirstMage();
        const before = battle();
        await click('Spark');
        await click('Spark');
        expect(screen.queryByText('Prep here')).toBeNull();
        await click('Spark');
        await click('Close');
        expect(screen.queryByText('Prep here')).toBeNull();
        expect(battle()).toBe(before);
      });

      it('adds a spell to a breach that holds one, but not to a destroyed breach', async () => {
        await startGame();
        await openFirstMage();
        withSpells(['Spark'], [spark(0)]);
        await press(/^Breach II: Closed/);
        await press('Destroy breach II');
        await click('Spark');
        expect(firstBreaches().getAllByText('Prep here')).toHaveLength(3);
        await press(/^Breach I: Open, holds Spark/);
        expect(cardsOf(0).prepped).toEqual([spark(0), spark(0)]);
      });

      it('casts a spell from its breach, with the damage that an open breach adds', async () => {
        await startGame();
        await openFirstMage();
        withSpells([], [spark(0), spark(2), spark(3)]);
        await press(/^Breach I: Open/);
        expect(firstBreaches().getByText(/Deal 1 damage/)).toBeInTheDocument();
        expect(firstBreaches().getByRole('button', { name: 'Cast Spark' })).toBeInTheDocument();
        await press(/^Breach I: Open/);
        await press(/^Breach IV: Closed/);
        expect(firstBreaches().getByRole('button', { name: 'Cast Spark' })).toBeInTheDocument();
        await press(/^Breach IV: Closed/);
        await press(/^Breach III: Open/);
        await press('Cast Spark +1 damage');
        expect(cardsOf(0)).toMatchObject({
          prepped: [spark(0), spark(3)],
          discarded: ['Spark'],
        });
        expect(firstBreaches().getByRole('button', { name: 'Breach III: Open' })).toHaveFocus();
        await click(/^Undo: .+ casts Spark$/);
        expect(cardsOf(0).prepped).toEqual([spark(0), spark(2), spark(3)]);
      });

      it.each([
        { players: 2, size: 'computer' },
        { players: 4, size: 'computer' },
        { players: 4, size: 'large' },
      ] as const)('works beside each breach ($players players, $size)', async (options) => {
        await startGame({ players: options.players });
        act(() => setScreen(options.size));
        withSpells(['Spark'], [spark(0), spark(0), spark(3)]);
        const [first] = screen.getAllByRole('list', { name: 'Hand' });
        await userEvent.click(within(first as HTMLElement).getByRole('button', { name: 'Spark' }));
        await press('Prep here breach III');
        expect(cardsOf(0).prepped).toContainEqual(spark(2));

        await press('Cast Spark +1 damage');
        expect(cardsOf(0).prepped).not.toContainEqual(spark(2));
        expect(firstBreaches().getAllByRole('button', { name: 'Cast Spark' })).toHaveLength(3);

        // The text and the costs of a closed breach are behind a click on it.
        expect(firstBreaches().queryByText(/Deal 1 damage/)).toBeNull();
        await press(/^Breach IV: Closed, holds Spark/);
        expect(firstBreaches().getByText(/Deal 1 damage/)).toBeInTheDocument();
        await press(/^Open breach IV/);
        expect(firstBreaches().getByText('Breach IV: Open, holds Spark')).toBeInTheDocument();
        await press(/^Breach IV: Open/);
        await press('Destroy breach IV');
        expect(cardsOf(0)).toMatchObject({ prepped: [spark(0), spark(0)] });
        expect(cardsOf(0).discarded).toEqual(['Spark', 'Spark']);
      });

      it('leaves the breaches empty once the cards are turned off', async () => {
        await startGame({ mageCards: false });
        await openFirstMage();
        withSpells([], [spark(0)]);
        expect(screen.queryByText(/holds/)).toBeNull();
      });

      describe('over two breaches', () => {
        const SURGE = 'PyrotechnicSurge';
        const surge = {
          ...card(SURGE, 'spell', 4, 'war-eternal'),
          name: { en: 'Pyrotechnic Surge' },
          touchesTwoBreaches: true,
        };
        const catalog = testCatalog({ cards: [...fullCardPool(), surge] });
        const over = (first: number, second: number) => [
          { cardId: SURGE, breaches: [first, second] as const },
        ];

        it('takes one tap between two breaches, and adds what each open one gives', async () => {
          await startGame({ catalog });
          await openFirstMage();
          withSpells([SURGE], [], 3);
          await click('Pyrotechnic Surge');
          expect(firstBreaches().queryByText('Prep here')).toBeNull();
          expect(firstBreaches().getAllByRole('button', { name: /^Prep between/ })).toHaveLength(3);
          // One breach alone cannot take it.
          await press(/^Breach III/);
          expect(cardsOf(0).prepped).toEqual([]);

          await press('Prep between III and IV');
          expect(cardsOf(0)).toMatchObject({ hand: [], prepped: over(2, 3) });
          expect(firstBreaches().queryByRole('button', { name: /^Prep between/ })).toBeNull();
          const third = 'Breach III: Open, holds Pyrotechnic Surge';
          expect(firstBreaches().getByRole('button', { name: third })).toHaveFocus();

          await press('Breach IV: Open, holds Pyrotechnic Surge');
          expect(firstBreaches().getByText('on III and IV')).toBeInTheDocument();
          await press('Cast Pyrotechnic Surge +2 damage');
          expect(cardsOf(0)).toMatchObject({ prepped: [], discarded: [SURGE] });
          await click(/^Undo: .+ casts Pyrotechnic Surge$/);
          expect(cardsOf(0).prepped).toEqual(over(2, 3));
          await press(third);
          await press('Destroy breach III');
          expect(cardsOf(0)).toMatchObject({ prepped: [], discarded: [SURGE] });
        });

        it('is not offered beside a destroyed breach', async () => {
          await startGame({ catalog });
          await openFirstMage();
          withSpells([SURGE], []);
          await press(/^Breach II: Closed/);
          await press('Destroy breach II');
          await click('Pyrotechnic Surge');
          const pairs = firstBreaches().getAllByRole('button', { name: /^Prep between/ });
          expect(pairs.map(({ textContent }) => textContent)).toEqual([
            'III – IVPrep between III and IV',
          ]);
        });

        it.each([2, 4] as const)(
          'has one Cast button on a computer (%i players)',
          async (players) => {
            await startGame({ players, catalog });
            act(() => setScreen('computer'));
            withSpells([SURGE], []);
            const [hand] = screen.getAllByRole('list', { name: 'Hand' });
            await userEvent.click(
              within(hand as HTMLElement).getByRole('button', { name: 'Pyrotechnic Surge' }),
            );
            await press('Prep between II and III');
            expect(cardsOf(0).prepped).toEqual(over(1, 2));
            // Only breach III is open.
            const cast = { name: 'Cast Pyrotechnic Surge +1 damage' };
            expect(firstBreaches().getAllByRole('button', cast)).toHaveLength(1);
            await press('Breach III: Open, holds Pyrotechnic Surge');
            expect(firstBreaches().getAllByRole('button', cast)).toHaveLength(1);
            await press('Cast Pyrotechnic Surge +1 damage');
            expect(cardsOf(0)).toMatchObject({ prepped: [], discarded: [SURGE] });
          },
        );
      });
    });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('never shows them on %s once they are turned off', async (_, wide) => {
      await startGame({ wide, mageCards: false });
      if (!wide) await openFirstMage();
      expect(screen.getAllByRole('list', { name: 'Breaches' }).length).toBeGreaterThan(0);
      expect(screen.queryByRole('list', { name: 'Hand' })).toBeNull();
      expect(screen.queryByRole('button', { name: /in the deck$/ })).toBeNull();
      expect(screen.queryByRole('button', { name: /^Gain a card for/ })).toBeNull();
    });

    describe('gained from the market', () => {
      const marketCard = (index: number) => {
        const card = useGameStore.getState().setup?.market[index]?.card;
        if (!card) throw new Error('No such pile');
        return { id: card.id, name: card.name.en, text: card.text.en };
      };
      const gainButtons = () => screen.getAllByRole('button', { name: /^Gain a card for/ });
      const gain = (index: number) => click(new RegExp(`^Gain ${marketCard(index).name}, `));
      const inHand = (seat: number, name: string) =>
        within(screen.getAllByRole('list', { name: 'Hand' })[seat]!).queryByRole('button', {
          name,
        });

      it('goes to the discard pile on a phone, and shows its text', async () => {
        await startGame();
        await openFirstMage();
        await userEvent.click(gainButtons()[0]!);
        expect(sheet().getByRole('heading', { name: 'Player 1 gains a card' })).toBeInTheDocument();
        const { id, name, text } = marketCard(0);
        expect(sheet().queryByText(text)).toBeNull();

        await gain(0);
        expect(cardsOf(0).discarded).toEqual([id]);
        expect(battle().market[0]?.count).toBe(6);
        expect(sheet().getByText(`${name} → discard pile`)).toBeInTheDocument();
        expect(sheet().getByRole('heading', { name })).toBeInTheDocument();
        expect(sheet().getByText(text)).toBeInTheDocument();
      });

      it('appears in the hand of an ally on a wide screen, and is undone at once', async () => {
        await startGame({ wide: true });
        const start = battle();
        const { id, name } = marketCard(1);
        await userEvent.click(gainButtons()[1]!);
        expect(gainButtons()[1]).toHaveAttribute('aria-pressed', 'true');
        await gain(1);
        expect(inHand(1, name)).toBeNull();
        await click(`Hand: ${name}`);
        expect(inHand(1, name)).toBeInTheDocument();
        expect(inHand(0, name)).toBeNull();
        expect(cardsOf(1).discarded).toEqual([]);

        await click(`Top of deck: ${name}`);
        expect(cardsOf(1).deck[0]).toBe(id);
        expect(inHand(1, name)).toBeNull();

        await click(
          `Undo: ${useGameStore.getState().setup!.mages[1]!.name.en} gains ${name}, on top of the deck`,
        );
        expect(battle()).toEqual(start);
        expect(screen.queryByRole('button', { name: `Hand: ${name}` })).toBeNull();
      });

      it('gives several cards in a row, until the next turn', async () => {
        await startGame({ wide: true });
        await userEvent.click(gainButtons()[0]!);
        await gain(0);
        await gain(2);
        expect(cardsOf(0).discarded).toEqual([marketCard(2).id, marketCard(0).id]);
        await click(/^Draw turn/);
        expect(screen.queryByRole('region', { name: /gains a card$/ })).toBeNull();
        expect(
          screen.getByRole('button', { name: `Remove 1 card from ${marketCard(0).name}` }),
        ).toBeInTheDocument();
      });

      it('does not offer to move a card gained before', async () => {
        await startGame({ wide: true });
        await userEvent.click(gainButtons()[0]!);
        await gain(0);
        await click('Done');
        expect(gainButtons()[0]).toHaveFocus();
        await userEvent.click(gainButtons()[0]!);
        expect(screen.queryByRole('button', { name: `Hand: ${marketCard(0).name}` })).toBeNull();
        expect(screen.getByText(/^Tap a pile:/)).toBeInTheDocument();
      });

      it('does nothing with an empty pile', async () => {
        await startGame({ wide: true });
        const market = battle().market.map((pile, at) => (at === 0 ? { ...pile, count: 0 } : pile));
        act(() => useGameStore.getState().setBattle({ ...battle(), market }));
        await userEvent.click(gainButtons()[0]!);
        await gain(0);
        expect(cardsOf(0).discarded).toEqual([]);
        expect(screen.getByText(/^Tap a pile:/)).toBeInTheDocument();
      });
    });

    it('hides the discarded cards of the same type on a phone, until asked', async () => {
      await startGame();
      await openFirstMage();
      await userEvent.click(deckButtons()[0]!);
      for (let left = 4; left > 0; left -= 1) await click('Discard: Crystal');
      const takeBack = () =>
        section('Discard pile').getAllByRole('button', { name: 'Take back in hand: Crystal' });
      expect(takeBack()).toHaveLength(1);
      const [showAll] = section('Discard pile').getAllByRole('button', { name: /3/ });
      await userEvent.click(showAll as HTMLElement);
      expect(takeBack()).toHaveLength(4);
    });

    it('can be undone', async () => {
      await startGame({ wide: true });
      const start = battle();
      await userEvent.click(deckButtons()[1]!);
      await click('Discard: Spark');
      await userEvent.keyboard('{Escape}');
      expect(battle()).not.toEqual(start);
      await click(/^Undo: .+ discards Spark$/);
      expect(battle()).toEqual(start);
    });
  });

  describe('undo', () => {
    const undoButton = () => screen.getByRole('button', { name: /^(Undo:|Nothing to undo)/ });

    it.each([
      ['a phone', false],
      ['a wide screen', true],
    ])('goes back over different actions, the last one first, on %s', async (_, wide) => {
      await startGame({ wide });
      const start = battle();
      expect(undoButton()).toHaveAttribute('aria-disabled', 'true');
      await click('Remove 1 life from Gravehold');
      const hit = battle();
      await click(/^Draw turn/);
      expect(battle().turnOrder.drawn).toHaveLength(1);

      await userEvent.click(undoButton());
      expect(battle()).toEqual(hit);
      expect(status()).toBe('Draw a turn to start playing');
      expect(undoButton()).toHaveAttribute('aria-disabled', 'false');
      await userEvent.click(undoButton());
      expect(battle()).toEqual(start);
      expect(gravehold().getByText('30')).toBeInTheDocument();
      expect(undoButton()).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(undoButton());
      expect(battle()).toEqual(start);
    });

    it('undoes what was done to a breach', async () => {
      await startGame({ wide: true });
      act(() => setScreen('large'));
      const start = battle();
      const [destroy] = screen.getAllByRole('button', { name: 'Destroy breach III' });
      await userEvent.click(destroy as HTMLElement);
      expect(battle().mages[0]?.breaches[2]?.destroyed).toBe(true);
      await userEvent.click(undoButton());
      expect(battle()).toEqual(start);
    });

    it('goes back a limited number of actions', async () => {
      await startGame();
      // Two counters in turn, so that every tap is an action.
      const hit = async (times: number) => {
        for (let n = 0; n < times; n++) {
          await click(n % 2 ? /^Remove 1 life from (?!Gravehold)/ : 'Remove 1 life from Gravehold');
        }
      };
      await hit(2);
      const oldest = battle();
      await hit(UNDO_LIMIT);
      for (let undo = 0; undo < UNDO_LIMIT + 2; undo++) await userEvent.click(undoButton());
      expect(battle()).toEqual(oldest);
      expect(undoButton()).toHaveAttribute('aria-disabled', 'true');
    });

    it('undoes the changes of a counter in a row at once, and says how much it was', async () => {
      await startGame();
      expect(undoButton()).toHaveAccessibleName('Nothing to undo');
      for (let hit = 0; hit < 12; hit++) await click('Remove 1 life from Gravehold');
      expect(undoButton()).toHaveAccessibleName('Undo: Gravehold loses 12 life');
      await click(/^Draw turn/);
      expect(undoButton()).toHaveAccessibleName(/^Undo: Turn drawn \((Player \d|Nemesis)\)$/);
      await userEvent.click(undoButton());
      expect(undoButton()).toHaveAccessibleName('Undo: Gravehold loses 12 life');
      await userEvent.click(undoButton());
      expect(battle().graveholdLife).toBe(30);
      expect(undoButton()).toHaveAccessibleName('Nothing to undo');
    });

    it('says what the last action was while held on a phone, without undoing it', async () => {
      await startGame();
      await click('Remove 1 life from Gravehold');
      vi.useFakeTimers();
      try {
        fireEvent.pointerDown(undoButton(), { pointerType: 'touch' });
        act(() => {
          vi.advanceTimersByTime(500);
        });
        expect(screen.getByText('Undo: Gravehold loses 1 life')).toHaveClass('block');
        fireEvent.pointerUp(undoButton(), { pointerType: 'touch' });
        fireEvent.click(undoButton());
        expect(screen.getByText('Undo: Gravehold loses 1 life')).toHaveClass('hidden');
        expect(battle().graveholdLife).toBe(29);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  it('goes to the main page from the menu, and back to the game', async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click('Menu');
    await click('Home');
    await click(/^Continue/);
    await screen.findByRole('heading', { name: 'Game in progress' });
    expect(gravehold().getByText('29')).toBeInTheDocument();
  });

  it('goes to the main page with the back button, skipping the choices', async () => {
    await startGame();
    act(() => window.history.back());
    expect(await screen.findByRole('button', { name: /^Continue/ })).toBeEnabled();
  });

  it('keeps the game while visiting Settings', async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click('Menu');
    await click('Settings');
    await click('Close');
    await screen.findByRole('heading', { name: 'Game in progress' });
    expect(gravehold().getByText('29')).toBeInTheDocument();
    act(() => window.history.back());
    expect(await screen.findByRole('button', { name: /^Continue/ })).toBeEnabled();
  });

  it('keeps the game on the device, for the next time', async () => {
    await startGame();
    await click('Remove 1 life from Gravehold');
    await click(/^Draw turn/);
    const played = battle();
    const kept = localStorage.getItem('aec-game') ?? '';
    act(() => useGameStore.getState().setBattle(null));
    localStorage.setItem('aec-game', kept);
    await act(async () => {
      await useGameStore.persist.rehydrate();
    });
    expect(battle()).toEqual(played);
  });

  it('opens on the main page when no game is in progress', async () => {
    window.history.replaceState(null, '', '/#/play');
    renderApp();
    expect(await screen.findByRole('button', { name: /^Continue/ })).toBeDisabled();
  });

  it('forgets the game in progress when another one is drawn', async () => {
    await startGame();
    const { setup, setSetup } = useGameStore.getState();
    if (!setup) throw new Error('No drawn game');
    act(() => setSetup(setup));
    expect(useGameStore.getState().battle).toBeNull();
  });
});
