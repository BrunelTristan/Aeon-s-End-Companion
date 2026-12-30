import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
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
});
