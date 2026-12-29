import { useCallback } from 'react';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { useCatalog } from '@presentation/state/appDataStore';

/** Finds the name and text of a nemesis card, given its id. */
export function useFindNemesisCard(): (cardId: string) => NemesisCard | undefined {
  const { nemesisCards } = useCatalog();
  return useCallback((cardId) => nemesisCards.find(({ id }) => id === cardId), [nemesisCards]);
}
