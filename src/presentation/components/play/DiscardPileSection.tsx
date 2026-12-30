import { useState } from 'react';
import type { NemesisPlay } from '@domain/battle/NemesisPlay';
import { NEMESIS_DECK_CARD_TYPES } from '@domain/catalog/NemesisCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { useComputerScreen, useWideScreen } from '@presentation/state/useWideScreen';
import { IconButton } from '../IconButton';
import { BackInPlayIcon } from '../icons';
import { PLACE_LOOKS } from '../placeLooks';
import { collapsePile } from './collapsePile';
import { HiddenCardsGap } from './HiddenCardsGap';
import { NEMESIS_CARD_STYLES } from './nemesisCardStyles';
import { PileCardItem } from './PileCardItem';
import { PileTitle } from './PileTitle';
import type { PileActions } from './tableProps';
import { useDiscardedCards, type DiscardedCard } from './useDiscardedCards';

interface DiscardPileSectionProps extends Pick<PileActions, 'onReturnCard'> {
  play: NemesisPlay;
  /** The card shown in full. */
  openId: string | null;
  onToggle: (cardId: string) => void;
}

/** A short pile stays in one column on a wide screen. */
const MIN_COLUMN = 5;

/** The nemesis discard pile in the real order, the most recent card first. */
export function DiscardPileSection({
  play,
  openId,
  onToggle,
  onReturnCard,
}: DiscardPileSectionProps) {
  const t = useMessages();
  const localize = useLocalize();
  const wide = useWideScreen();
  const computer = useComputerScreen();
  const [showAll, setShowAll] = useState(false);

  const cards = useDiscardedCards(play);
  const collapsed = collapsePile(cards);
  const hidden = cards.length - collapsed.filter((entry) => 'card' in entry).length;
  const missing = NEMESIS_DECK_CARD_TYPES.filter((type) => !cards.some((c) => c.type === type));

  const item = (discarded: DiscardedCard) => {
    const { card, state, type, index } = discarded;
    const place = cards.indexOf(discarded);
    const end =
      place === 0 ? t.play.lastInPile : place === cards.length - 1 ? t.play.firstInPile : null;
    const label = format(t.play.putBackNamed, { name: localize(card.name) });
    const putBack = () => onReturnCard(index);
    return (
      <PileCardItem
        key={card.id}
        card={card}
        state={state}
        tier={state.tier}
        place={end ?? String(place + 1)}
        isEnd={end !== null}
        open={openId === card.id}
        onToggle={() => onToggle(card.id)}
        actions={
          <IconButton
            tooltip={t.play.putBack}
            label={label}
            icon={<BackInPlayIcon />}
            onClick={putBack}
            className={PLACE_LOOKS.nemesis}
          />
        }
        openActions={
          <button
            type="button"
            aria-label={label}
            onClick={putBack}
            className={`mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-current text-sm font-semibold hover:bg-white/10 ${NEMESIS_CARD_STYLES[type].accent}`}
          >
            <BackInPlayIcon className="size-5" />
            <span className="text-slate-50">{t.play.putBack}</span>
          </button>
        }
      />
    );
  };

  const perColumn = Math.max(MIN_COLUMN, Math.ceil(cards.length / (computer ? 3 : 2)));
  const columns = Array.from({ length: Math.ceil(cards.length / perColumn) }, (_, column) =>
    cards.slice(column * perColumn, (column + 1) * perColumn),
  );

  return (
    <section aria-label={t.play.discardPile} className="mt-2 border-t border-slate-800">
      <PileTitle
        count={cards.length}
        action={
          !wide &&
          hidden > 0 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className={`min-h-11 rounded-[10px] border px-3 text-[13px] font-semibold hover:bg-slate-800 ${PLACE_LOOKS.nemesis}`}
            >
              {showAll ? t.play.showLess : format(t.play.showMore, { n: hidden })}
            </button>
          )
        }
      >
        {t.play.discardPile}
      </PileTitle>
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
                  <HiddenCardsGap key={`gap-${String(index)}`} count={entry.hidden} />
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
  );
}
