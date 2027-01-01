import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LANGUAGES, type Language } from '@domain/shared/Language';

/** English is the default and reference language; the others are full translations. */
export const LOCALES = LANGUAGES;
export type Locale = Language;

/** The interface language for a browser language such as "de-AT"; English when it is not translated. */
export function localeFor(browserLanguage: string): Locale {
  const [language] = browserLanguage.toLowerCase().split('-');
  return LOCALES.find((locale) => locale === language) ?? 'en';
}

interface PreferencesState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Whether the app shows the hand, the deck and the discard pile of the mages. */
  mageCards: boolean;
  setMageCards: (mageCards: boolean) => void;
  /** Whether the app draws the nemesis cards and goes through them during the nemesis turn. */
  nemesisCards: boolean;
  setNemesisCards: (nemesisCards: boolean) => void;
}

/** UI preferences, kept in this browser only. */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      locale: localeFor(navigator.language),
      setLocale: (locale) => set({ locale }),
      mageCards: true,
      setMageCards: (mageCards) => set({ mageCards }),
      nemesisCards: true,
      setNemesisCards: (nemesisCards) => set({ nemesisCards }),
    }),
    { name: 'aec-preferences', version: 1 },
  ),
);
