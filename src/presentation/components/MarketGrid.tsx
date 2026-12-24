import type { MarketSlot } from '@domain/market/MarketPreset';
import type { Market } from '@domain/market/MarketSolver';
import { format } from '@presentation/i18n/format';
import { costRuleLabel } from '@presentation/i18n/labels';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from './cardStyles';
import { tileNameSize } from './tileNameSize';

/** The nine slots of a market preset, before drawing: type and cost rule of each pile. */
export function MarketSlotGrid({ slots }: { slots: readonly MarketSlot[] }) {
  const t = useMessages();
  return (
    <ul className="grid grid-cols-3 gap-2 wide:gap-3">
      {slots.map((slot, index) => (
        <li
          key={index}
          className={`flex min-h-14 flex-col justify-between rounded-xl border px-2 py-1.5 wide:min-h-24 wide:justify-start wide:gap-1 wide:p-3.5 ${CARD_STYLES[slot.type].tile}`}
        >
          <span
            className={`text-xs font-bold tracking-wide uppercase ${CARD_STYLES[slot.type].accent}`}
          >
            {t.cardType[slot.type]}
          </span>
          <span className="text-sm text-slate-100 wide:text-base">
            {costRuleLabel(slot.cost, t)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The nine drawn piles. Tapping one opens its card. */
export function MarketCardGrid({
  market,
  onOpen,
}: {
  market: Market;
  onOpen: (index: number) => void;
}) {
  const t = useMessages();
  const name = useLocalize();
  return (
    <ul className="grid grid-cols-3 gap-2">
      {market.map(({ card }, index) => {
        const style = CARD_STYLES[card.type];
        const cardName = name(card.name);
        return (
          <li key={card.id}>
            <button
              type="button"
              onClick={() => onOpen(index)}
              className={`flex h-full min-h-18 w-full flex-col justify-between gap-1 rounded-xl border px-1.5 py-1.5 text-left ${style.tile}`}
            >
              <span
                className={`${tileNameSize(cardName)} leading-tight font-semibold wrap-break-word hyphens-auto text-slate-50`}
              >
                {cardName}
              </span>{' '}
              <span className="flex items-center justify-between gap-1">
                <span className={`text-[11px] font-bold tracking-wide uppercase ${style.accent}`}>
                  {t.cardType[card.type]}
                </span>{' '}
                <span
                  aria-label={format(t.cost.aether, { cost: card.cost })}
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${style.badge}`}
                >
                  {card.cost}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
