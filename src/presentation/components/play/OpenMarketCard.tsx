import type { SupplyCard } from '@domain/catalog/SupplyCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardText } from '../CardText';
import { CloseIcon } from '../icons';

/** The columns of the market band. Keep them in step with the grid of MarketBand. */
const COLUMNS = [
  {
    count: 3,
    start: 'left-0',
    middle: 'left-1/2 -translate-x-1/2',
    end: 'left-full -translate-x-full',
  },
  {
    count: 9,
    start: 'min-[1100px]:left-0 min-[1100px]:translate-x-0',
    middle: 'min-[1100px]:left-1/2 min-[1100px]:-translate-x-1/2',
    end: 'min-[1100px]:left-full min-[1100px]:-translate-x-full',
  },
] as const;

/** Centred on its pile, except at both ends of a line, to stay on the screen. */
const sideOf = (index: number): string =>
  COLUMNS.map(({ count, start, middle, end }) => {
    const column = index % count;
    if (column === 0) return start;
    return column === count - 1 ? end : middle;
  }).join(' ');

interface OpenMarketCardProps {
  card: SupplyCard;
  /** Place of the pile in the market. */
  index: number;
  onClose: () => void;
}

/** A whole market card, just above its pile on a wide screen. The table stays usable around it. */
export function OpenMarketCard({ card, index, onClose }: OpenMarketCardProps) {
  const t = useMessages();
  const localize = useLocalize();
  const style = CARD_STYLES[card.type];
  const name = localize(card.name);
  return (
    <section
      aria-label={name}
      className={`absolute bottom-[calc(100%+0.625rem)] z-20 w-85 rounded-2xl border-2 bg-slate-950 shadow-[0_-10px_28px_#000c] ${style.border} ${sideOf(index)}`}
    >
      <div className={`rounded-[14px] pb-3.5 pl-3.5 ${style.open}`}>
        <div className="flex items-center gap-2.5 pt-1 pr-1">
          <span
            role="img"
            aria-label={format(t.cost.aether, { cost: card.cost })}
            className={`flex size-9 shrink-0 items-center justify-center rounded-full font-extrabold ${style.badge}`}
          >
            {card.cost}
          </span>
          <div className="min-w-0 flex-1">
            <p className={`text-[13px] leading-tight font-bold ${style.accent}`}>
              {t.cardType[card.type]}
            </p>
            <h3 className="text-lg leading-tight font-bold text-slate-50">{name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-200 hover:bg-slate-950/40"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="mt-1.5 pr-3.5 text-slate-50">
          <CardText text={localize(card.text)} />
        </div>
      </div>
    </section>
  );
}
