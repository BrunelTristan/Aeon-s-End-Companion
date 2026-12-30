import type { MageState } from '@domain/battle/Battle';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { useFindPlayerCard } from './useFindPlayerCard';

export interface PreppedSpell {
  readonly card: PlayerCard;
  /** Its place in its breach. */
  readonly index: number;
}

/**
 * The spells that each breach of a mage holds, given the index of the breach. None when the players
 * turned the cards of the mages off.
 */
export function usePreppedSpells({ cards }: MageState): (breach: number) => PreppedSpell[] {
  const find = useFindPlayerCard();
  const shown = usePreferencesStore(({ mageCards }) => mageCards);
  return (breach) =>
    (shown ? (cards.prepped[breach] ?? []) : []).flatMap((cardId, index) => {
      const card = find(cardId);
      return card ? [{ card, index }] : [];
    });
}
