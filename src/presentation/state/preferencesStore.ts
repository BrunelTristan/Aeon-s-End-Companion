import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** English is the default and reference language; French is a full translation. */
export const LOCALES = ['en', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];

const detectLocale = (): Locale =>
  navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';

interface PreferencesState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

/** UI preferences, kept in this browser only. */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      locale: detectLocale(),
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'aec-preferences', version: 1 },
  ),
);
