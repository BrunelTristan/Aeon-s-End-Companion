import { useCallback } from 'react';
import { localize, type LocalizedText } from '@domain/shared/Language';
import { usePreferencesStore } from './preferencesStore';

/** Returns a function that picks card data in the interface language, falling back to English. */
export function useLocalize(): (text: LocalizedText) => string {
  const locale = usePreferencesStore((state) => state.locale);
  return useCallback((text: LocalizedText) => localize(text, locale), [locale]);
}
