import { useState } from 'react';
import { awaitsFirstCards, type ExtraPile } from '@domain/battle/ExtraPile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { IconButton } from '../IconButton';
import { PLACE_LOOKS } from '../placeLooks';
import { Sheet } from '../Sheet';
import { groupRuns, type CardRun } from './groupRuns';
import { MageCardItem } from './MageCardItem';
import { PilePlace } from './PilePlace';
import { useFindPlayerCard } from './useFindPlayerCard';

interface ExtraPileSheetProps {
  pile: ExtraPile;
  /** Takes the last card. */
  onRemove: () => void;
  onClose: () => void;
}

/**
 * All the cards of the extra pile, in order, like a discard pile. Copies that follow each other share
 * a line. The mages gain the last card from the market; players with their own cards remove it here.
 */
export function ExtraPileSheet({ pile, onRemove, onClose }: ExtraPileSheetProps) {
  const { rule, cards } = pile;
  const t = useMessages();
  const find = useFindPlayerCard();
  const magesInApp = usePreferencesStore(({ mageCards }) => mageCards);
  /** How many cards are under the open run: it stays open when a card above it leaves. */
  const [openUnder, setOpenUnder] = useState<number | null>(null);
  const words = t.extraPile[rule.type];

  const placeOf = ({ from, count }: CardRun): string => {
    if (from === 0) return t.play.lastInPile;
    if (from + count === cards.length) return t.play.firstInPile;
    return count > 1 ? `${String(from + 1)}–${String(from + count)}` : String(from + 1);
  };

  return (
    <Sheet title={format(words.count, { n: cards.length })} onClose={onClose} tall>
      {cards.length === 0 && <p className="text-sm text-slate-400">{words.empty}</p>}
      <ol>
        {groupRuns(cards).map((run) => {
          const { cardId, from, count } = run;
          const card = find(cardId);
          if (!card) return null;
          const under = cards.length - from - count;
          return (
            <MageCardItem
              key={under}
              card={card}
              lead={<PilePlace place={placeOf(run)} isEnd={from === 0 || under === 0} />}
              open={under === openUnder}
              onToggle={() => setOpenUnder(under === openUnder ? null : under)}
              actions={
                <>
                  {count > 1 && (
                    <span className="w-9 shrink-0 text-center text-lg font-extrabold text-slate-50">
                      ×{count}
                    </span>
                  )}
                  {from === 0 && !magesInApp && !awaitsFirstCards(pile) && (
                    <IconButton
                      tooltip={format(t.play.removePileCard, { name: words.name })}
                      icon={<span className="text-2xl font-bold">−</span>}
                      className={PLACE_LOOKS.nemesis}
                      onClick={onRemove}
                    />
                  )}
                </>
              }
            />
          );
        })}
      </ol>
      {magesInApp && cards.length > 0 && (
        <p className="mt-2 text-sm text-slate-400">{words.gainHint}</p>
      )}
    </Sheet>
  );
}
