import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { usePreferencesStore } from './state/preferencesStore';

describe('App', () => {
  beforeEach(() => {
    usePreferencesStore.setState({ locale: 'en' });
  });

  it('shows the home screen in English', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Set up a game' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('switches the interface to French', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Français' }));
    expect(screen.getByRole('heading', { name: 'Préparer une partie' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement.lang).toBe('fr');
  });
});
