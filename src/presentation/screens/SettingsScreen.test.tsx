import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { navigate } from '@presentation/navigation/router';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { testCatalog } from '../../test/catalogFixtures';
import { renderApp } from '../../test/renderApp';

describe('SettingsScreen', () => {
  it('turns the cards of the mages off and on again', async () => {
    renderApp({ at: 'settings' });
    const toggle = await screen.findByRole('switch', { name: 'Hand and deck of the mages' });
    expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(usePreferencesStore.getState().mageCards).toBe(false);
    expect(localStorage.getItem('aec-preferences')).toContain('"mageCards":false');
    await userEvent.click(toggle);
    expect(toggle).toBeChecked();
  });

  it('shows the cost of a banned card in the circle of the market', async () => {
    const [card] = testCatalog().cards;
    const { ports } = renderApp();
    await ports.bannedCards.save(new Set([card!.id]));
    act(() => navigate('settings'));
    const item = (await screen.findByText(card!.name.en)).closest('li') as HTMLElement;
    const cost = within(item).getByRole('img', { name: `Costs ${String(card!.cost)} aether` });
    expect(cost).toHaveTextContent(String(card!.cost));
  });
});
