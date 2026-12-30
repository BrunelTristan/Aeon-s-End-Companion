import { useCallback, useMemo } from 'react';
import { playerCards, type PlayerCard } from '@domain/catalog/PlayerCard';
import { useCatalog } from '@presentation/state/appDataStore';

/** Finds the name, type, cost and text of a card of the players, given its id. */
export function useFindPlayerCard(): (cardId: string) => PlayerCard | undefined {
  const catalog = useCatalog();
  const cards = useMemo(
    () => new Map(playerCards(catalog).map((card) => [card.id, card])),
    [catalog],
  );
  return useCallback((cardId) => cards.get(cardId), [cards]);
}
