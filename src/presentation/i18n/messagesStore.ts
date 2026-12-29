import { create } from 'zustand';
import type { Locale } from '@presentation/state/preferencesStore';
import { en, type Messages } from './en';

type LoadedMessages = { readonly en: Messages } & { readonly [L in Locale]?: Messages };

/** The interface texts loaded so far. English comes with the app, for what may fail before the rest. */
export const useMessagesStore = create<LoadedMessages>()(() => ({ en }));

/** Each language is a separate file, downloaded when first needed (and precached for offline use). */
const LOADERS: Record<Exclude<Locale, 'en'>, () => Promise<Messages>> = {
  fr: async () => (await import('./fr')).fr,
  de: async () => (await import('./de')).de,
  pl: async () => (await import('./pl')).pl,
  ja: async () => (await import('./ja')).ja,
};

export async function loadMessages(locale: Locale): Promise<void> {
  if (locale === 'en' || useMessagesStore.getState()[locale]) return;
  useMessagesStore.setState({ [locale]: await LOADERS[locale]() });
}
