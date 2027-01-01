import type { ReactNode } from 'react';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardText } from '../CardText';
import { CostBadge } from '../CostBadge';
import { ChevronDownIcon } from '../icons';

interface MageCardItemProps {
  card: PlayerCard;
  /** Before the card: how many copies, or its place in the pile. */
  lead: ReactNode;
  /** Shown in full instead of on one line. */
  open: boolean;
  onToggle: () => void;
  /** Icon buttons. */
  actions: ReactNode;
  /** Under its text. */
  effect?: ReactNode;
  /** What one of its buttons asks, even when its text is not shown. */
  question?: ReactNode;
}

/** A card of a mage on one line. A tap shows its text under it; its buttons stay in place. */
export function MageCardItem({
  card,
  lead,
  open,
  onToggle,
  actions,
  effect,
  question,
}: MageCardItemProps) {
  const t = useMessages();
  const localize = useLocalize();
  const style = CARD_STYLES[card.type];
  return (
    <li
      className={open || question ? `my-1 rounded-xl border pr-0 pb-2.5 ${style.panel}` : 'py-0.5'}
    >
      <div className="flex items-center gap-2">
        {lead}
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-sm border-l-4 border-current pl-2.5 text-left ${style.accent} ${open ? '' : 'hover:bg-slate-800'}`}
        >
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-[15px] font-semibold text-slate-50">
              {localize(card.name)}
            </span>{' '}
            <span className="flex items-center gap-1.25 text-xs font-semibold">
              {t.cardType[card.type]}{' '}
              <CostBadge card={card} className="size-4.25 text-[11px] leading-none" />
            </span>
          </span>
          {open && <ChevronDownIcon className="size-4.5 shrink-0 rotate-180 text-slate-300" />}
        </button>
        {actions}
      </div>
      {open && (
        <div className="mt-1.5 px-3">
          <CardText text={localize(card.text)} />
          {effect}
        </div>
      )}
      {question && <div className="mt-2 px-3">{question}</div>}
    </li>
  );
}
