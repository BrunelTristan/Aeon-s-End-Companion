import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { BUTTON_GROUPS } from '@presentation/components/help/buttonGroups';
import { UNDO_LIMIT } from '@domain/battle/BattleHistory';
import { format } from '@presentation/i18n/format';
import { en } from '@presentation/i18n/en';
import { renderApp } from '../../test/renderApp';
import { setScreen } from '../../test/wideScreen';

const { buttons, holdHint, hoverHint } = en.help;
const undoText = format(buttons.undo, { n: UNDO_LIMIT });
const PHONE_ONLY = [
  buttons.otherMage,
  buttons.closeMage,
  buttons.nemesisTokens,
  buttons.marketStrip,
  buttons.banPhone,
];

const openHelp = async (device: Parameters<typeof setScreen>[0]) => {
  setScreen(device);
  renderApp({ at: 'help' });
  await screen.findByRole('heading', { name: 'Help' });
};

describe('HelpScreen', () => {
  beforeEach(() => setScreen('phone'));

  it('opens a topic with a tap on a phone', async () => {
    await openHelp('phone');
    const text = screen.getByText(undoText);
    expect(text).not.toBeVisible();
    await userEvent.click(screen.getByText('Buttons and symbols'));
    expect(text).toBeVisible();
  });

  it('explains the buttons that only a phone has', async () => {
    await openHelp('phone');
    PHONE_ONLY.forEach((text) => expect(screen.getByText(text)).toBeInTheDocument());
    expect(screen.getByText(buttons.breach)).toBeInTheDocument();
    // Once for each group with such buttons: the mages' cards, the corruptions and the nemesis' cards.
    expect(screen.getAllByText(holdHint)).toHaveLength(3);
    expect(screen.queryByText(buttons.marketCard)).not.toBeInTheDocument();
  });

  it.each([
    { device: 'tablet', breach: buttons.breach, hint: holdHint },
    { device: 'computer', breach: buttons.breachComputer, hint: hoverHint },
  ] as const)('leaves them out on a $device, in full', async ({ device, breach, hint }) => {
    await openHelp(device);
    PHONE_ONLY.forEach((text) => expect(screen.queryByText(text)).not.toBeInTheDocument());
    screen.getAllByText(hint).forEach((text) => expect(text).toBeVisible());
    [breach, buttons.marketCard, buttons.ban, undoText].forEach((text) =>
      expect(screen.getByText(text)).toBeVisible(),
    );
  });

  it('leaves the cards of the mages out once they are turned off', async () => {
    renderApp({ at: 'help', mageCards: false });
    await screen.findByRole('heading', { name: 'Help' });
    [
      buttons.handCard,
      buttons.mageDeck,
      buttons.gainCard,
      buttons.takeBack,
      en.help.topics.mageCards.text,
    ].forEach((text) => expect(screen.queryByText(text)).not.toBeInTheDocument());
    expect(screen.getByText(buttons.power)).toBeInTheDocument();
    expect(screen.getAllByText(holdHint)).toHaveLength(1);
  });

  it('uses every text about a button', () => {
    const used = BUTTON_GROUPS.flatMap(({ entries }) => entries.map(({ text }) => text));
    expect(used.sort()).toEqual(Object.keys(buttons).sort());
  });
});
