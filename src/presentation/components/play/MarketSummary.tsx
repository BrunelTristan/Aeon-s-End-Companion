import type { Market } from '@domain/market/MarketSolver';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';

/** The nine piles in one line: type (colour) and cost only. */
export function MarketStrip({ market }: { market: Market }) {
  const t = useMessages();
  const name = useLocalize();
  return (
    <ul
      aria-label={t.prepare.market}
      className="flex min-w-0 flex-1 items-center gap-0.5 rounded-xl border border-slate-700 bg-slate-900 px-1.25"
    >
      {market.map(({ card }) => (
        <li
          key={card.id}
          className={`flex h-7.5 flex-1 items-center justify-center rounded-[3px] text-xs font-extrabold ${CARD_STYLES[card.type].badge}`}
        >
          <span aria-hidden="true">{card.cost}</span>
          <span className="sr-only">
            {name(card.name)}, {t.cardType[card.type]}, {format(t.cost.aether, { cost: card.cost })}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The nine piles with their names: one line on a computer, 3 × 3 on a tablet. */
export function MarketBand({ market }: { market: Market }) {
  const t = useMessages();
  const name = useLocalize();
  return (
    <ul
      aria-label={t.prepare.market}
      className="grid min-w-0 flex-1 grid-cols-3 gap-2 rounded-xl border border-slate-700 bg-slate-900 p-2 min-[1100px]:grid-cols-9"
    >
      {market.map(({ card }) => {
        const style = CARD_STYLES[card.type];
        return (
          <li
            key={card.id}
            className={`flex min-h-14 flex-row-reverse items-center justify-between gap-1.5 rounded-lg border p-2 min-[1100px]:min-h-21 min-[1100px]:flex-col min-[1100px]:items-start ${style.tile}`}
          >
            <span
              aria-label={format(t.cost.aether, { cost: card.cost })}
              role="img"
              className={`flex size-6.5 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${style.badge}`}
            >
              {card.cost}
            </span>
            <strong className="max-w-full min-w-0 text-[13px] leading-tight font-semibold wrap-break-word hyphens-auto text-slate-50">
              {name(card.name)}
            </strong>
          </li>
        );
      })}
    </ul>
  );
}
