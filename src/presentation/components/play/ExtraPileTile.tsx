import type { ReactNode } from 'react';
import type { ExtraPile } from '@domain/battle/ExtraPile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardsIcon, ChevronDownIcon } from '../icons';
import { EXTRA_PILE_LOOK } from './extraPileLooks';
import { useFindPlayerCard } from './useFindPlayerCard';

interface ExtraPileTileProps {
  pile: ExtraPile;
  onOpen: () => void;
  /** What the players can do with the pile, if anything. */
  children?: ReactNode;
}

/**
 * The pile that the nemesis adds to the market: how many cards, and the last one. A line under the
 * nine piles on a phone or a tablet, a tenth tile on a computer. A tap shows all its cards.
 */
export function ExtraPileTile({ pile: { rule, cards }, onOpen, children }: ExtraPileTileProps) {
  const t = useMessages();
  const localize = useLocalize();
  const card = useFindPlayerCard()(cards[0] ?? '');
  const words = t.extraPile[rule.type];
  return (
    <li
      className={`col-span-3 flex rounded-xl border min-[1100px]:wide:col-span-1 min-[1100px]:wide:flex-col ${EXTRA_PILE_LOOK}`}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className="flex min-h-13 min-w-0 flex-1 items-center gap-2.5 rounded-[11px] px-2.5 py-1.5 text-left hover:bg-[#4d0f2d] min-[1100px]:wide:items-start min-[1100px]:wide:px-2"
      >
        <CardsIcon className="size-5 shrink-0 text-rose-300 min-[1100px]:wide:hidden" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="flex items-center gap-0.5 text-xs font-bold whitespace-nowrap text-rose-300 min-[1100px]:wide:text-[11px]">
            <span className="min-[1100px]:wide:hidden">{words.name}</span>
            <span className="hidden min-[1100px]:wide:inline">{words.short}</span>
            <span> · {cards.length}</span>
            <ChevronDownIcon className="size-3.5 shrink-0 -rotate-90" />
          </span>{' '}
          <span className="flex items-center gap-1 text-[15px] font-semibold text-slate-50 min-[1100px]:wide:items-start min-[1100px]:wide:text-sm">
            <span className="min-w-0 flex-1 wrap-break-word">
              {card ? localize(card.name) : words.empty}
            </span>{' '}
            {card && (
              <span
                role="img"
                aria-label={format(t.cost.aether, { cost: card.cost })}
                className={`flex size-5.5 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${CARD_STYLES[card.type].badge}`}
              >
                {card.cost}
              </span>
            )}
          </span>
        </span>
      </button>
      {children && (
        <div className="flex w-28 shrink-0 overflow-hidden rounded-r-[11px] border-l border-rose-700 wide:w-40 min-[1100px]:wide:h-11 min-[1100px]:wide:w-auto min-[1100px]:wide:rounded-l-none min-[1100px]:wide:rounded-tr-none min-[1100px]:wide:rounded-b-[11px] min-[1100px]:wide:border-t min-[1100px]:wide:border-l-0">
          {children}
        </div>
      )}
    </li>
  );
}
