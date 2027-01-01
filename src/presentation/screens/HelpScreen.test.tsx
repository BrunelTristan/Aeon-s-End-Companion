import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { BUTTON_GROUPS } from '@presentation/components/help/buttonGroups';
import { en } from '@presentation/i18n/en';
import { renderApp } from '../../test/renderApp';
import { setScreen } from '../../test/wideScreen';

const { buttons, holdHint, hoverHint } = en.help;

const openHelp = async (device: Parameters<typeof setScreen>[0]) => {
  setScreen(device);
  renderApp({ at: 'help' });
  await screen.findByRole('heading', { name: 'Help' });
};

describe('HelpScreen', () => {
  beforeEach(() => setScreen('phone'));

  it('opens a topic with a tap on a phone', async () => {
    await openHelp('phone');
    const text = screen.getByText(buttons.undo);
    expect(text).not.toBeVisible();
    await userEvent.click(screen.getByText('Buttons and symbols'));
    expect(text).toBeVisible();
  });

  it('explains the buttons that only a phone has', async () => {
    await openHelp('phone');
    expect(screen.getByText(buttons.nemesisTokens)).toBeInTheDocument();
    expect(screen.getByText(holdHint)).toBeInTheDocument();
  });

  it.each([
    { device: 'tablet', hint: holdHint },
    { device: 'computer', hint: hoverHint },
  ] as const)('leaves them out on a $device, in full', async ({ device, hint }) => {
    await openHelp(device);
    expect(screen.queryByText(buttons.nemesisTokens)).not.toBeInTheDocument();
    [hint, buttons.closedBreach, buttons.undo].forEach((text) =>
      expect(screen.getByText(text)).toBeVisible(),
    );
  });

  it.each(['phone', 'tablet', 'computer'] as const)(
    'explains each symbol only once on a %s',
    async (device) => {
      await openHelp(device);
      Object.values(buttons)
        // Each of these two opens the same board, on its own devices.
        .filter((text) => text !== (device === 'phone' ? buttons.sideBoard : buttons.nemesisTokens))
        .forEach((text) => expect(screen.getByText(text)).toBeInTheDocument());
    },
  );

  it('says what the colours of the borders mean', async () => {
    await openHelp('phone');
    const cards = screen.getByRole('heading', { name: en.help.groups.cards, hidden: true });
    const section = within(cards.closest('section') as HTMLElement);
    [en.play.turnOrder, en.help.groups.mages, en.help.groups.nemesis, 'Corruptions'].forEach(
      (place) => expect(section.getByText(place)).toBeInTheDocument(),
    );
  });

  it('leaves the cards of the mages out once they are turned off', async () => {
    renderApp({ at: 'help', mageCards: false });
    await screen.findByRole('heading', { name: 'Help' });
    [
      buttons.market,
      buttons.hand,
      buttons.spellBreach,
      buttons.sidePile,
      en.sidePile.corruption.name,
      en.help.topics.mageCards.text,
    ].forEach((text) => expect(screen.queryByText(text)).not.toBeInTheDocument());
    [buttons.power, buttons.discard].forEach((text) =>
      expect(screen.getByText(text)).toBeInTheDocument(),
    );
  });

  it('leaves the nemesis cards out once they are turned off', async () => {
    renderApp({ at: 'help', nemesisCards: false });
    await screen.findByRole('heading', { name: 'Help' });
    [
      buttons.shield,
      buttons.resolved,
      buttons.backInPlay,
      en.help.topics.nemesisCards.text,
    ].forEach((text) => expect(screen.queryByText(text)).not.toBeInTheDocument());
    [buttons.cards, buttons.nemesisTokens, en.help.topics.nemesis.text].forEach((text) =>
      expect(screen.getByText(text)).toBeInTheDocument(),
    );
  });

  it('leaves out the button that opens the cards once the app holds none', async () => {
    renderApp({ at: 'help', mageCards: false, nemesisCards: false });
    await screen.findByRole('heading', { name: 'Help' });
    expect(screen.queryByText(buttons.cards)).not.toBeInTheDocument();
    expect(screen.getByText(buttons.discard)).toBeInTheDocument();
  });

  it('uses every text about a button', () => {
    const used = BUTTON_GROUPS.flatMap(({ states = [], entries }) => [...states, ...entries]);
    expect([...new Set(used.map(({ text }) => text))].sort()).toEqual(Object.keys(buttons).sort());
  });
});
