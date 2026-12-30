import type { MageState } from '@domain/battle/Battle';
import type { PreppedSpell } from '@domain/battle/MageCards';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { useFindPlayerCard } from './useFindPlayerCard';

export interface HeldSpell extends Pick<PreppedSpell, 'breaches'> {
  readonly card: PlayerCard;
  /** Its place among the prepped spells of the mage. */
  readonly index: number;
}

/**
 * The spells that each breach of a mage holds, given the index of the breach. A spell over two
 * breaches is in both. None when the players turned the cards of the mages off.
 */
export function usePreppedSpells({ cards }: MageState): (breach: number) => HeldSpell[] {
  const find = useFindPlayerCard();
  const shown = usePreferencesStore(({ mageCards }) => mageCards);
  const held = (shown ? cards.prepped : []).flatMap(({ cardId, breaches }, index) => {
    const card = find(cardId);
    return card ? [{ card, index, breaches }] : [];
  });
  return (breach) => held.filter(({ breaches }) => breaches.includes(breach));
}
