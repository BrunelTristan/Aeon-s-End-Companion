import { usePreferencesStore, type Locale } from '@presentation/state/preferencesStore';
import { de } from './de';
import { en, type Messages } from './en';
import { fr } from './fr';
import { ja } from './ja';
import { pl } from './pl';

const dictionaries: Record<Locale, Messages> = { en, fr, de, pl, ja };

/** Returns the UI texts in the current language, e.g. `useMessages().home.setupTitle`. */
export function useMessages(): Messages {
  const locale = usePreferencesStore((state) => state.locale);
  return dictionaries[locale];
}
