import { useState, type ReactNode } from 'react';
import type { CardGain } from '@domain/battle/Battle';
import { awaitsFirstCards, type ExtraPile } from '@domain/battle/ExtraPile';
import { GAIN_PLACES, type GainPlace } from '@domain/battle/MageCards';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardText } from '../CardText';
import { DiscardIcon, HandIcon, PileTopIcon } from '../icons';
import { ExtraPileTile } from './ExtraPileTile';
import { marketColumns } from './extraPileLooks';
import { MarketTile } from './MarketTile';
import type { CountedPile, GainActions } from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

export interface GainMarketProps extends GainActions {
  piles: readonly CountedPile[];
  /** Null for a nemesis that adds no pile to the market. */
  extraPile: ExtraPile | null;
  onOpenExtraPile: () => void;
  /** The card that the mage just gained, which can still go to another place. */
  gained: CardGain | null;
}

const PLACE_ICONS: Readonly<Record<GainPlace, ReactNode>> = {
  discarded: <DiscardIcon className="size-4.5 shrink-0" />,
  deck: <PileTopIcon className="size-4.5 shrink-0" />,
  hand: <HandIcon className="size-4.5 shrink-0" />,
};

const GAIN_BUTTON =
  'flex size-full items-center justify-center gap-1.5 bg-white/10 text-sm font-bold text-white -outline-offset-2 hover:bg-white/20 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-white/40';

/**
 * The market while a mage gains cards. A tap on a pile puts its card in their discard pile, then
 * the line above offers the two other places. The text of the card shows a wrong tap at once.
 */
export function GainMarket({
  piles,
  extraPile,
  onOpenExtraPile,
  gained,
  onGain,
  onMoveGained,
  before,
  after,
}: GainMarketProps & {
  /** On the line above the piles, around what it says. */
  before?: ReactNode;
  after?: ReactNode;
}) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindPlayerCard();
  /** The card shown in full under the piles. */
  const [openId, setOpenId] = useState<string | null>(null);
  const openCard = find(openId ?? '');
  const gainedCard = gained && find(gained.cardId);
  const extraCard = find(extraPile?.cards[0] ?? '');
  const gain = (index: number | null, cardId: string) => {
    setOpenId(cardId);
    onGain(index);
  };
  const gainedName = gainedCard ? localize(gainedCard.name) : '';

  return (
    <>
      <div className="mb-2 flex min-h-12 items-center gap-2 wide:gap-4">
        {before}
        <p
          aria-live="polite"
          className={`min-w-0 flex-1 text-sm leading-tight wide:flex-none wide:text-base ${gained ? 'font-semibold text-slate-50' : 'text-slate-300'}`}
        >
          {gained ? format(t.play.gained[gained.place], { card: gainedName }) : t.play.gainHint}
        </p>
        {gained && (
          <div className="flex shrink-0 gap-1.5">
            {GAIN_PLACES.filter((place) => place !== gained.place).map((place) => (
              <button
                key={place}
                type="button"
                aria-label={format(t.play.cardAction, {
                  action: t.play.gainPlace[place],
                  card: gainedName,
                })}
                onClick={() => onMoveGained(place)}
                className="flex min-h-11 min-w-11 items-center gap-1.5 rounded-[10px] border border-violet-600 px-2 text-left text-[13px] leading-tight font-semibold text-slate-100 hover:bg-slate-800 wide:px-3"
              >
                {PLACE_ICONS[place]}
                {t.play.gainPlace[place]}
              </button>
            ))}
          </div>
        )}
        {after}
      </div>
      <ul
        aria-label={t.prepare.market}
        className={`grid gap-2 ${marketColumns(extraPile !== null)}`}
      >
        {piles.map((pile, index) => {
          const { card, count, max } = pile;
          const name = localize(card.name);
          return (
            <MarketTile
              key={card.id}
              pile={pile}
              open={card.id === openId}
              onToggle={() => setOpenId(card.id === openId ? null : card.id)}
            >
              <button
                type="button"
                aria-label={`${format(t.play.gainNamed, { name })}, ${format(t.play.pileCards, { n: count, max })}`}
                aria-disabled={count === 0}
                onClick={() => {
                  if (count > 0) gain(index, card.id);
                }}
                className={GAIN_BUTTON}
              >
                {t.play.gain}
                <span className="text-[13px] font-semibold text-slate-300">
                  {count}/{max}
                </span>
              </button>
            </MarketTile>
          );
        })}
        {extraPile && (
          <ExtraPileTile pile={extraPile} onOpen={onOpenExtraPile}>
            {extraCard && !awaitsFirstCards(extraPile) && (
              <button
                type="button"
                aria-label={`${format(t.play.gainNamed, { name: localize(extraCard.name) })}, ${format(t.extraPile[extraPile.rule.type].count, { n: extraPile.cards.length })}`}
                onClick={() => gain(null, extraCard.id)}
                className={GAIN_BUTTON}
              >
                {t.play.gain}
              </button>
            )}
          </ExtraPileTile>
        )}
      </ul>
      {/* Keeps room for a usual text, so that the piles seldom move under the finger. */}
      <div aria-live="polite" className="mt-2 min-h-32 wide:min-h-26">
        {openCard ? (
          <div
            className={`rounded-xl border px-3 py-1.5 *:leading-normal ${CARD_STYLES[openCard.type].panel}`}
          >
            <h3 className="font-bold text-slate-50">{localize(openCard.name)}</h3>
            <CardText text={localize(openCard.text)} />
          </div>
        ) : (
          <p className="text-sm text-slate-400">{t.play.readMarketCard}</p>
        )}
      </div>
    </>
  );
}
