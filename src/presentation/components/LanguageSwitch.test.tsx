import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Catalog } from '@domain/catalog/Catalog';
import type { Language } from '@domain/shared/Language';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { testCatalog } from '../../test/catalogFixtures';
import { renderWithDependencies } from '../../test/renderApp';
import { LanguageSwitch } from './LanguageSwitch';

const box = () => screen.getByRole('combobox');
const activeOption = () =>
  document.getElementById(box().getAttribute('aria-activedescendant') ?? '');

describe('LanguageSwitch', () => {
  beforeEach(() => {
    renderWithDependencies(<LanguageSwitch />);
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

    expect(box()).toHaveTextContent('Polski');
    await waitFor(() => expect(box()).toHaveAccessibleName('Język'));
    expect(usePreferencesStore.getState().locale).toBe('pl');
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

    await waitFor(() => expect(usePreferencesStore.getState().locale).toBe('fr'));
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

describe('LanguageSwitch while a language is loading', () => {
  const choose = async (name: string) => {
    await userEvent.click(box());
    await userEvent.click(screen.getByRole('option', { name }));
  };

  it('keeps the interface as it is until the texts are there, and only the last choice counts', async () => {
    const finish = new Map<Language, (catalog: Catalog) => void>();
    renderWithDependencies(<LanguageSwitch />, {
      catalogReader: {
        read: () => Promise.resolve(testCatalog()),
        readIn: (language) => new Promise((resolve) => finish.set(language, resolve)),
      },
    });

    await choose('Deutsch');
    await choose('Polski');
    expect(box()).toHaveTextContent('Polski');
    expect(box()).toHaveAttribute('aria-busy', 'true');
    expect(box()).toHaveAccessibleName('Language');

    finish.get('pl')?.(testCatalog());
    await waitFor(() => expect(box()).toHaveAccessibleName('Język'));
    finish.get('de')?.(testCatalog());
    await waitFor(() => expect(box()).toHaveAttribute('aria-busy', 'false'));
    expect(usePreferencesStore.getState().locale).toBe('pl');
  });

  it('stays in the current language and says so when the texts cannot be loaded', async () => {
    renderWithDependencies(<LanguageSwitch />, {
      catalogReader: {
        read: () => Promise.resolve(testCatalog()),
        readIn: () => Promise.reject(new Error('offline')),
      },
    });

    await choose('Deutsch');
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be downloaded');
    expect(box()).toHaveTextContent('English');
    expect(usePreferencesStore.getState().locale).toBe('en');
  });
});
