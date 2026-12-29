import type { ReactNode } from 'react';
import type { DeckTier } from '@domain/battle/NemesisDeck';
import type { CardInPlay } from '@domain/battle/NemesisPlay';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { ChevronDownIcon } from '../icons';
import { CounterBadge } from './CounterBadge';
import { NEMESIS_CARD_STYLES } from './nemesisCardStyles';
import { NemesisCardText } from './NemesisCardText';
import { PilePlace } from './PilePlace';
import { TierBadge } from './TierBadge';

interface PileCardItemProps {
  card: Pick<NemesisCard, 'name' | 'text' | 'power'>;
  state: CardInPlay;
  tier: DeckTier;
  /** Its place in the pile, as a number or a word. */
  place: string;
  /** The place is a word. */
  isEnd: boolean;
  /** Shows what is counted on the card, even on one line. */
  counted?: boolean;
  /** Its "Immediately" effect is still to come. */
  justRevealed?: boolean;
  /** Shown in full instead of on one line. */
  open: boolean;
  onToggle: () => void;
  /** Icon buttons. */
  actions: ReactNode;
  /** What replaces them under a card shown in full. */
  openActions?: ReactNode;
}

/** A nemesis card of a pile on one line. A tap shows the whole card in its place. */
export function PileCardItem({
  card,
  state,
  tier,
  place,
  isEnd,
  counted = false,
  justRevealed = true,
  open,
  onToggle,
  actions,
  openActions = <div className="mt-2.5 flex justify-end gap-2">{actions}</div>,
}: PileCardItemProps) {
  const t = useMessages();
  const localize = useLocalize();
  const { type } = state;
  const text = localize(card.text);
  const style = NEMESIS_CARD_STYLES[type];
  const typeName = <span className="block text-xs font-semibold">{t.nemesisCardType[type]}</span>;

  return (
    <li
      className={open ? `my-1 rounded-xl px-3 pt-1 pb-3 text-slate-100 ${style.current}` : 'py-0.5'}
    >
      <div className="flex items-center gap-2">
        {!open && <PilePlace place={place} isEnd={isEnd} />}
        {/* The same button in both looks, so that it keeps the keyboard focus. */}
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left ${style.accent} ${open ? '' : 'rounded-sm border-l-4 border-current pl-2.5 hover:bg-slate-800'}`}
        >
          <span className="min-w-0 flex-1">
            {open && typeName}
            <span className="flex items-center gap-2">
              <TierBadge tier={tier} className="h-5! min-w-6! bg-rose-300 text-[#200618]" />
              <span className="min-w-0 leading-tight text-slate-50">
                <span className={open ? 'text-lg font-bold' : 'block text-[15px] font-semibold'}>
                  {localize(card.name)}
                </span>{' '}
                {!open && <span className={style.accent}>{typeName}</span>}
              </span>
            </span>
          </span>
          {(open || counted) && (
            <>
              {state.shield > 0 && (
                <CounterBadge counter="shield" value={state.shield} className="text-sm" />
              )}
              {type !== 'attack' && (
                <CounterBadge
                  counter={type === 'minion' ? 'life' : 'tokens'}
                  value={type === 'minion' ? state.life : state.tokens}
                  className={`h-6.5 min-w-6.5 text-sm ${style.badge}`}
                />
              )}
            </>
          )}
          {open && <ChevronDownIcon className="size-4.5 shrink-0 rotate-180 text-slate-300" />}
        </button>
        {!open && actions}
      </div>
      {open && (
        <>
          {text && (
            <div className="mt-1">
              <NemesisCardText
                text={text}
                type={type}
                tokens={card.power ?? 0}
                justRevealed={justRevealed}
              />
            </div>
          )}
          {openActions}
        </>
      )}
    </li>
  );
}
