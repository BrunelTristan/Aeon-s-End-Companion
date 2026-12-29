import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { LanguageSwitch } from './LanguageSwitch';

const box = () => screen.getByRole('combobox');
const activeOption = () =>
  document.getElementById(box().getAttribute('aria-activedescendant') ?? '');

describe('LanguageSwitch', () => {
  beforeEach(() => {
    usePreferencesStore.setState({ locale: 'en' });
    render(<LanguageSwitch />);
  });

  it('shows the current language, and the others with their flag once open', async () => {
    expect(box()).toHaveAccessibleName('Language');
    expect(box()).toHaveTextContent('English');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(box());
    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      'English',
      'Français',
      'Deutsch',
      'Polski',
      '日本語',
    ]);
    const flags = options.map((option) => option.querySelector('img')?.getAttribute('src'));
    expect(new Set(flags).size).toBe(5);
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('English');
  });

  it('changes the language and closes', async () => {
    await userEvent.click(box());
    await userEvent.click(screen.getByRole('option', { name: 'Polski' }));

    expect(usePreferencesStore.getState().locale).toBe('pl');
    expect(box()).toHaveTextContent('Polski');
    expect(box()).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('works with the keyboard', async () => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('English');
    await userEvent.keyboard('{ArrowUp}');
    expect(activeOption()).toHaveTextContent('English');
    await userEvent.keyboard('{End}{ArrowDown}');
    expect(activeOption()).toHaveTextContent('日本語');
    await userEvent.keyboard('{Home}{ArrowDown}{Enter}');

    expect(usePreferencesStore.getState().locale).toBe('fr');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('keeps the language when closed with Escape or a tap outside', async () => {
    await userEvent.click(box());
    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(box());
    await userEvent.click(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(usePreferencesStore.getState().locale).toBe('en');
  });
});
