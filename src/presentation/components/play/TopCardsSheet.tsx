import { useState } from 'react';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { IconButton } from '../IconButton';
import { DiscardIcon } from '../icons';
import { PLACE_LOOKS } from '../placeLooks';
import { Sheet } from '../Sheet';
import { MageCardItem } from './MageCardItem';
import { PlayerNumber } from './PlayerNumber';
import type { MageCardActions, SeatedMage } from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

interface TopCardsSheetProps extends Pick<MageCardActions, 'onMoveMageCard'> {
  mages: readonly SeatedMage[];
  onClose: () => void;
}

/**
 * The top card of every deck, face up. Each player discards theirs or leaves it there. The card
 * under a discarded one stays hidden: each player reveals only one.
 */
export function TopCardsSheet({ mages, onMoveMageCard, onClose }: TopCardsSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindPlayerCard();
  const [openSeat, setOpenSeat] = useState<number | null>(null);
  /** The card that each mage discarded, by seat. */
  const [discarded, setDiscarded] = useState<Readonly<Record<number, string>>>({});

  return (
    <Sheet title={t.play.topCards} onClose={onClose}>
      <ul className="divide-y divide-slate-800">
        {mages.map(({ seat, mage, state }) => {
          const name = localize(mage.name);
          const discardedCard = find(discarded[seat] ?? '');
          const card = find(state.cards.deck[0] ?? '');
          return (
            <li key={seat} aria-label={name} className="py-2">
              <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-300">
                <PlayerNumber seat={seat} className="size-6 rounded-md text-sm" />
                {name}
              </h3>
              <div aria-live="polite">
                {discardedCard ? (
                  <p className="flex min-h-12 items-center text-sm text-slate-300">
                    {format(t.play.gained.discarded, { card: localize(discardedCard.name) })}
                  </p>
                ) : card ? (
                  <ul>
                    <MageCardItem
                      card={card}
                      lead={null}
                      open={openSeat === seat}
                      onToggle={() => setOpenSeat(openSeat === seat ? null : seat)}
                      actions={
                        <IconButton
                          tooltip={t.play.moveMageCard.discardFromDeck}
                          label={format(t.play.cardAction, {
                            action: t.play.moveMageCard.discardFromDeck,
                            card: localize(card.name),
                          })}
                          icon={<DiscardIcon />}
                          className={PLACE_LOOKS.mages}
                          onClick={() => {
                            setDiscarded({ ...discarded, [seat]: card.id });
                            onMoveMageCard(seat, 'discardFromDeck', 0);
                          }}
                        />
                      }
                    />
                  </ul>
                ) : (
                  <p className="flex min-h-12 items-center text-sm text-slate-400">
                    {t.play.noTopCard}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={onClose}
        className="mt-3 min-h-12 w-full rounded-xl bg-violet-600 px-4 font-bold text-white hover:bg-violet-500"
      >
        {t.play.done}
      </button>
    </Sheet>
  );
}
