import type { DeckCard, NemesisPlay } from '@domain/battle/NemesisPlay';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { useCatalog } from '@presentation/state/appDataStore';

/** A discarded nemesis card, with its name and text. */
export interface DiscardedCard {
  /** Its place in the discard pile: what the use cases take. */
  index: number;
  card: NemesisCard;
  type: DeckCard['type'];
  /** The card as printed. */
  state: DeckCard;
}

/** The nemesis discard pile, the most recent card first. */
export function useDiscardedCards({ discarded }: NemesisPlay): DiscardedCard[] {
  const { nemesisCards } = useCatalog();
  return discarded
    .flatMap((state, index): DiscardedCard[] => {
      const card = nemesisCards.find(({ id }) => id === state.cardId);
      return card ? [{ index, card, type: state.type, state }] : [];
    })
    .reverse();
}
