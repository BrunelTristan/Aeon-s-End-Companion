import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { en, type Messages } from './en';
import { useMessagesStore } from './messagesStore';

/** Returns the UI texts in the current language, e.g. `useMessages().home.setupTitle`. */
export function useMessages(): Messages {
  const locale = usePreferencesStore((state) => state.locale);
  return useMessagesStore((loaded) => loaded[locale]) ?? en;
}
