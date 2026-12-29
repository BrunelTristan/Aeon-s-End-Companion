import type { GetCatalog } from '@application/catalog/GetCatalog';
import { loadMessages } from '@presentation/i18n/messagesStore';
import { useAppDataStore } from './appDataStore';
import { useGameStore } from './gameStore';
import { usePreferencesStore, type Locale } from './preferencesStore';

let latest: Locale | null = null;

/**
 * Loads the interface and card texts of a language, then shows everything in it at once. Until then,
 * and when they cannot be loaded, the app stays in the current language. Only the last language asked
 * for counts.
 */
export async function changeLanguage(locale: Locale, getCatalog: GetCatalog): Promise<void> {
  latest = locale;
  try {
    const [catalog] = await Promise.all([getCatalog.execute(locale), loadMessages(locale)]);
    if (latest !== locale) return;
    useAppDataStore.getState().translated(catalog);
    useGameStore.getState().translate(catalog);
    usePreferencesStore.getState().setLocale(locale);
  } catch (error) {
    if (latest === locale) throw error;
  }
}
