import { useState, type ReactNode } from 'react';
import { acceptsCard, awaitsFirstCards, type ExtraPile } from '@domain/battle/ExtraPile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardText } from '../CardText';
import { PileBottomIcon, PileTopIcon } from '../icons';
import { ExtraPileTile } from './ExtraPileTile';
import { marketColumns } from './extraPileLooks';
import { MarketTile } from './MarketTile';
import { SUFFER_LOOK } from './sidePileLooks';
import {
  firstCardsMessage,
  type CountedPile,
  type ExtraPileActions,
  type FillAction,
} from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

export interface FillMarketProps extends ExtraPileActions {
  piles: readonly CountedPile[];
  extraPile: ExtraPile;
  /** What the players just did here. */
  lastFill: FillAction | null;
  /** Before the first turn, the first cards of the extra pile can go to its other end. */
  settingUp: boolean;
}

/**
 * The market while its cards go to the extra pile, as when the nemesis devours them: one tap each.
 * Once a pile is empty, its button deals the damage that replaces a card.
 */
export function FillMarket({
  piles,
  extraPile,
  lastFill,
  settingUp,
  onPutOnExtraPile,
  onMoveExtraPileCard,
  onSufferEmptyPile,
  onOpenExtraPile,
  before,
  after,
}: FillMarketProps & {
  /** On the line above the piles, around what it says. */
  before?: ReactNode;
  after?: ReactNode;
}) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindPlayerCard();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const openCard = openIndex === null ? undefined : piles[openIndex]?.card;
  const { type, startsWith, emptyDamage } = extraPile.rule;
  const words = t.extraPile[type];
  const awaited = awaitsFirstCards(extraPile);
  const { moreCards = 0 } = extraPile;
  const put = lastFill?.kind === 'putOnExtraPile' ? lastFill : null;
  const putCard = put && find(put.cardId);
  const putName = putCard ? localize(putCard.name) : '';
  // Once the pile has its first cards, any other one goes on top of them.
  const choosesEnd =
    settingUp &&
    extraPile.cards.length <= piles.filter(({ card }) => card.type === startsWith).length;
  const otherEnd = put?.end === 'last' ? 'first' : 'last';
  const ends = { last: t.play.lastInPile, first: t.play.firstInPile };
  const suffers = format(t.play.graveholdSuffers, { n: emptyDamage });

  const said = () => {
    if (!lastFill) return awaited ? firstCardsMessage(extraPile, t) : words.hint;
    if (!put) return suffers;
    const left = moreCards > 0 ? ` · ${format(words.left, { n: moreCards })}` : '';
    return (
      format(words.filled, { card: putName }) + (choosesEnd ? ` (${ends[put.end]})` : '') + left
    );
  };

  return (
    <>
      <div className="mb-2 flex min-h-12 items-center gap-2 wide:gap-4">
        {before}
        <p
          aria-live="polite"
          className={`min-w-0 flex-1 text-sm leading-tight wide:flex-none wide:text-base ${lastFill ? 'font-semibold text-slate-50' : 'text-slate-300'}`}
        >
          {said()}
          {/* Two copies in a row have the same text: the number makes a screen reader say both. */}
          <span className="sr-only"> {format(words.count, { n: extraPile.cards.length })}</span>
        </p>
        {put && choosesEnd && (
          <button
            type="button"
            aria-label={format(t.play.cardAction, { action: ends[otherEnd], card: putName })}
            onClick={() => onMoveExtraPileCard(otherEnd)}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-[10px] border border-rose-700 px-2 text-[13px] leading-tight font-semibold text-slate-100 hover:bg-slate-800 wide:px-3"
          >
            {otherEnd === 'first' ? (
              <PileBottomIcon className="size-4.5" />
            ) : (
              <PileTopIcon className="size-4.5" />
            )}
            {ends[otherEnd]}
          </button>
        )}
        {after}
      </div>
      <ul aria-label={t.prepare.market} className={`grid gap-2 ${marketColumns(true)}`}>
        {piles.map((pile, index) => {
          const { card, count, max } = pile;
          const name = localize(card.name);
          const accepted = count > 0 && acceptsCard(extraPile, card.id);
          return (
            <MarketTile
              key={card.id}
              pile={pile}
              open={index === openIndex}
              onToggle={() => setOpenIndex(index === openIndex ? null : index)}
            >
              {/* Before the first turn, the players take a card of another pile instead. */}
              {count === 0 && !awaited ? (
                <button
                  type="button"
                  aria-label={format(t.play.cardAction, { action: suffers, card: name })}
                  onClick={() => onSufferEmptyPile(index)}
                  className={`flex size-full flex-col items-center justify-center font-bold -outline-offset-2 ${SUFFER_LOOK}`}
                >
                  <span className="text-[11px] leading-tight">{t.play.gravehold}</span>
                  <span className="text-lg leading-none">−{emptyDamage}</span>
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={`${format(words.fillNamed, { name })}, ${format(t.play.pileCards, { n: count, max })}`}
                  aria-disabled={!accepted}
                  onClick={() => {
                    if (accepted) onPutOnExtraPile(index);
                  }}
                  className={`flex size-full items-center justify-center bg-rose-900 font-bold whitespace-nowrap text-white -outline-offset-2 hover:bg-rose-800 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-white/40 aria-disabled:*:text-inherit wide:gap-1.5 wide:text-sm ${words.fill.length > 9 ? 'gap-1 text-[11px]' : 'gap-1.5 text-sm'}`}
                >
                  {words.fill}
                  <span className="text-[0.93em] font-semibold text-rose-200">
                    {count}/{max}
                  </span>
                </button>
              )}
            </MarketTile>
          );
        })}
        <ExtraPileTile pile={extraPile} onOpen={onOpenExtraPile} />
      </ul>
      {openCard && (
        <div
          aria-live="polite"
          className={`mt-2 rounded-xl border px-3 py-1.5 *:leading-normal ${CARD_STYLES[openCard.type].panel}`}
        >
          <h3 className="sr-only">{localize(openCard.name)}</h3>
          <CardText text={localize(openCard.text)} />
        </div>
      )}
    </>
  );
}
