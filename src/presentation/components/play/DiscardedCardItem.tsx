import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { IconButton } from '../IconButton';
import { ChevronDownIcon, UndoIcon } from '../icons';
import { CounterBadge } from './CounterBadge';
import { NEMESIS_CARD_STYLES } from './nemesisCardStyles';
import { NemesisCardText } from './NemesisCardText';
import { TierBadge } from './TierBadge';
import type { DiscardedCard } from './useDiscardedCards';

interface DiscardedCardItemProps {
  discarded: DiscardedCard;
  /** Its place in the pile, as a number or a word. */
  place: string;
  /** The place is a word. */
  isEnd: boolean;
  /** Shown in full instead of on one line. */
  open: boolean;
  onToggle: () => void;
  onReturn: () => void;
}

/** A discarded nemesis card on one line. A tap shows the whole card in its place. */
export function DiscardedCardItem({
  discarded: { card, type, state },
  place,
  isEnd,
  open,
  onToggle,
  onReturn,
}: DiscardedCardItemProps) {
  const t = useMessages();
  const localize = useLocalize();
  const name = localize(card.name);
  const text = localize(card.text);
  const style = NEMESIS_CARD_STYLES[type];
  const typeName = <span className="block text-xs font-semibold">{t.nemesisCardType[type]}</span>;

  return (
    <li
      className={open ? `my-1 rounded-xl px-3 pt-1 pb-3 text-slate-100 ${style.current}` : 'py-0.5'}
    >
      <div className="flex items-center gap-2">
        {!open && (
          <span
            className={`w-12.5 shrink-0 text-right text-xs font-semibold ${isEnd ? 'text-violet-300' : 'text-slate-400'}`}
          >
            {place}
          </span>
        )}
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
              <TierBadge tier={state.tier} className="h-5! min-w-6! bg-rose-300 text-[#200618]" />
              <span className="min-w-0 leading-tight text-slate-50">
                <span className={open ? 'text-lg font-bold' : 'block text-[15px] font-semibold'}>
                  {name}
                </span>{' '}
                {!open && <span className={style.accent}>{typeName}</span>}
              </span>
            </span>
          </span>
          {open && (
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
              <ChevronDownIcon className="size-4.5 shrink-0 rotate-180 text-slate-300" />
            </>
          )}
        </button>
        {!open && (
          <IconButton
            tooltip={t.play.putBack}
            label={format(t.play.putBackNamed, { name })}
            icon={<UndoIcon />}
            onClick={onReturn}
          />
        )}
      </div>
      {open && (
        <>
          {text && (
            <div className="mt-1">
              <NemesisCardText text={text} type={type} tokens={card.power ?? 0} justRevealed />
            </div>
          )}
          <button
            type="button"
            aria-label={format(t.play.putBackNamed, { name })}
            onClick={onReturn}
            className={`mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-current text-sm font-semibold hover:bg-white/10 ${style.accent}`}
          >
            <UndoIcon className="size-5" />
            <span className="text-slate-50">{t.play.putBack}</span>
          </button>
        </>
      )}
    </li>
  );
}
