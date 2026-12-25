import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useGameStore } from '@presentation/state/gameStore';
import { createNemesisPlay } from '@domain/battle/NemesisPlay';
import {
  basicNemesisCards,
  lifelessNemesis,
  nemesisCard,
  testCatalog,
} from '../../test/catalogFixtures';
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
          nemesisCards: { ...play, deck, inPlay: [haze, { ...sky, tokens }] },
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

    it('closes a card with its button or the back button, without asking to quit', async () => {
      await playing();
      await click(/^sky/);
      await click('Close');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await click(/^sky/);
      act(() => window.history.back());
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(screen.getByRole('heading', { name: 'Game in progress' })).toBeInTheDocument();
      act(() => window.history.back());
      expect(await screen.findByRole('dialog', { name: 'Quit the game?' })).toBeInTheDocument();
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
  });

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
