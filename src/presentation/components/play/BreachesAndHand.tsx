import { useState } from 'react';
import type { PreppedSpell } from '@domain/battle/MageCards';
import { useMessages } from '@presentation/i18n/useMessages';
import { IconButton } from '../IconButton';
import { CloseIcon } from '../icons';
import { BreachList, BreachRow } from './Breaches';
import { HandTiles } from './HandTiles';
import { SpellPanel } from './SpellPanel';
import type { BreachActions, SeatedMage, SpellActions } from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

interface BreachesAndHandProps extends BreachActions, SpellActions {
  seated: SeatedMage;
  /** One row, or a list with the main buttons (`list`) or all of them (`completeList`). */
  breaches: 'row' | 'list' | 'completeList';
  /** Shows the cards of the mage, with one of the hand in full. */
  onOpenCards: (cardId?: string) => void;
  /** This mage gains cards of the market. */
  gaining: boolean;
  onToggleGaining: () => void;
}

/**
 * The breaches of a mage with the hand under them. A tap on a spell in hand shows its text, and turns
 * every breach into a place to prep it, or every space between two when the spell touches both.
 */
export function BreachesAndHand({
  seated,
  breaches,
  onChangeBreach,
  onPrepSpell,
  onCastSpell,
  onRevealDecks,
  onOpenCards,
  gaining,
  onToggleGaining,
}: BreachesAndHandProps) {
  const t = useMessages();
  const find = useFindPlayerCard();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const { seat, state } = seated;
  // The spell may have left the hand since then, as when an action is undone.
  const place = pickedId === null ? -1 : state.cards.hand.indexOf(pickedId);
  const picked = place < 0 ? undefined : find(pickedId ?? '');

  const actions = {
    seated,
    onChangeBreach,
    onCastSpell,
    onRevealDecks,
    picked: picked && {
      touchesTwoBreaches: picked.touchesTwoBreaches === true,
      onPrep: (breaches: PreppedSpell['breaches']) => {
        onPrepSpell(seat, place, breaches);
        setPickedId(null);
      },
    },
  };
  return (
    <>
      {breaches === 'row' ? (
        <BreachRow {...actions} />
      ) : (
        <BreachList {...actions} complete={breaches === 'completeList'} />
      )}
      <HandTiles
        seated={seated}
        onOpen={onOpenCards}
        pickedId={picked?.id}
        onPick={(cardId) => setPickedId(cardId === picked?.id ? null : cardId)}
        gaining={gaining}
        onToggleGaining={onToggleGaining}
      />
      {picked && (
        <SpellPanel
          card={picked}
          action={
            <IconButton
              tooltip={t.common.close}
              icon={<CloseIcon />}
              onClick={() => setPickedId(null)}
            />
          }
        />
      )}
    </>
  );
}
