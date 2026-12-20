import { usePreferencesStore, type Locale } from '@presentation/state/preferencesStore';
import { en, type Messages } from './en';
import { fr } from './fr';

const dictionaries: Record<Locale, Messages> = { en, fr };

/** Returns the UI texts in the current language, e.g. `useMessages().home.setupTitle`. */
export function useMessages(): Messages {
  const locale = usePreferencesStore((state) => state.locale);
  return dictionaries[locale];
}
