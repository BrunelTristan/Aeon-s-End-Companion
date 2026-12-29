import { useState } from 'react';
import type { NemesisPlay } from '@domain/battle/NemesisPlay';
import { NEMESIS_DECK_CARD_TYPES } from '@domain/catalog/NemesisCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useComputerScreen, useWideScreen } from '@presentation/state/useWideScreen';
import { IconButton } from '../IconButton';
import { DestroyIcon } from '../icons';
import { Sheet } from '../Sheet';
import { collapsePile } from './collapsePile';
import { DiscardedCardItem } from './DiscardedCardItem';
import type { PileActions } from './tableProps';
import { TierBadge } from './TierBadge';
import { useDiscardedCards, type DiscardedCard } from './useDiscardedCards';

interface NemesisPileSheetProps extends PileActions {
  play: NemesisPlay;
  onClose: () => void;
}

/** A short pile stays in one column on a wide screen. */
const MIN_COLUMN = 5;

/** The nemesis deck, then its discard pile in the real order, the most recent card first. */
export function NemesisPileSheet({
  play,
  onDiscardTop,
  onReturnCard,
  onClose,
}: NemesisPileSheetProps) {
  const t = useMessages();
  const wide = useWideScreen();
  const computer = useComputerScreen();
  const [showAll, setShowAll] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const cards = useDiscardedCards(play);
  const collapsed = collapsePile(cards);
  const hidden = cards.length - collapsed.filter((entry) => 'card' in entry).length;
  const missing = NEMESIS_DECK_CARD_TYPES.filter((type) => !cards.some((c) => c.type === type));
  const [next] = play.deck;
  const left = play.deck.length;

  const item = (discarded: DiscardedCard) => {
    const { id } = discarded.card;
    const place = cards.indexOf(discarded);
    const end =
      place === 0 ? t.play.lastInPile : place === cards.length - 1 ? t.play.firstInPile : null;
    return (
      <DiscardedCardItem
        key={id}
        discarded={discarded}
        place={end ?? String(place + 1)}
        isEnd={end !== null}
        open={openId === id}
        onToggle={() => setOpenId(openId === id ? null : id)}
        onReturn={() => onReturnCard(discarded.index)}
      />
    );
  };

  const perColumn = Math.max(MIN_COLUMN, Math.ceil(cards.length / (computer ? 3 : 2)));
  const columns = Array.from({ length: Math.ceil(cards.length / perColumn) }, (_, column) =>
    cards.slice(column * perColumn, (column + 1) * perColumn),
  );

  return (
    <Sheet title={t.play.nemesisCards} onClose={onClose} large>
      <section
        aria-label={t.play.nemesisDeckTitle}
        className="flex min-h-13 items-center justify-between border-b border-slate-800 pb-1.5"
      >
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{t.play.nemesisDeckTitle}</h3>
          <p className="flex items-center gap-1.5 text-xs text-slate-300">
            {next ? (
              <>
                {format(t.play.nextCardTier, {
                  left: left === 1 ? t.play.cardLeft : format(t.play.cardsLeft, { n: left }),
                })}
                <TierBadge tier={next.tier} />
              </>
            ) : (
              t.play.emptyDeck
            )}
          </p>
        </div>
        <IconButton
          tooltip={t.play.discardTop}
          icon={<DestroyIcon />}
          onClick={onDiscardTop}
          disabled={!next}
        />
      </section>

      <section aria-label={t.play.discardPile}>
        <div className="flex min-h-13 items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-slate-200">
            {t.play.discardPile} <span className="ml-0.5 text-slate-400">{cards.length}</span>
          </h3>
          {!wide && hidden > 0 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="min-h-11 rounded-[10px] border border-violet-600 px-3 text-[13px] font-semibold text-violet-300 hover:bg-slate-800"
            >
              {showAll ? t.play.showLess : format(t.play.showMore, { n: hidden })}
            </button>
          )}
        </div>
        {wide ? (
          <div className="grid grid-cols-2 items-start gap-6 min-[1100px]:grid-cols-3">
            {columns.map((column, index) => (
              <ol key={index} start={index * perColumn + 1}>
                {column.map(item)}
              </ol>
            ))}
          </div>
        ) : (
          <ol>
            {showAll
              ? cards.map(item)
              : collapsed.map((entry, index) =>
                  'card' in entry ? (
                    item(entry.card)
                  ) : (
                    <li
                      key={`gap-${String(index)}`}
                      className="flex min-h-7 items-center gap-2.5 pl-18 text-[13px] text-slate-400"
                    >
                      <span aria-hidden="true" className="text-[11px] tracking-[2px]">
                        •••
                      </span>
                      {entry.hidden === 1
                        ? t.play.oneHiddenCard
                        : format(t.play.hiddenCards, { n: entry.hidden })}
                    </li>
                  ),
                )}
          </ol>
        )}
        {missing.length > 0 && (
          <p className="pt-2 text-sm text-slate-400">
            {cards.length === 0
              ? t.play.noNemesisDiscard
              : missing.map((type) => t.play.noneDiscarded[type]).join(' · ')}
          </p>
        )}
      </section>
    </Sheet>
  );
}
