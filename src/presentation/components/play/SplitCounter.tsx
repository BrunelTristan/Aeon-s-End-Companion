import type { ReactNode } from 'react';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { HALF } from './counterStyles';

interface SplitCounterProps {
  /** Whose life, shields or tokens they are, which nemesis token or which market card, for the names of the buttons. */
  name: string;
  counter?: CardCounter | 'nemesisTokens' | 'pileCards';
  /** Null when the card's text has yet to set it. */
  value: number | null;
  /** The fewest they can have. */
  min?: number | undefined;
  /** The most they can have, if there is a limit. */
  max?: number | undefined;
  /** Writes the limit after the number. */
  showMax?: boolean;
  onChange: (change: number) => void;
  /** Size and look of the number. */
  className: string;
  /** Shown before the number. */
  icon?: ReactNode;
  /** A note placed on the number. */
  badge?: ReactNode;
  /** What a screen reader says, instead of the number with its unit. */
  label?: string;
}

/**
 * The inside of a tile showing a number, a life total by default: the left half removes 1, the right
 * half adds 1.
 * The tile around it must be `relative` and centre its content.
 */
export function SplitCounter({
  name,
  counter = 'life',
  value,
  min = 0,
  max = Infinity,
  showMax = false,
  onChange,
  className,
  icon,
  badge,
  label,
}: SplitCounterProps) {
  const t = useMessages();
  const labels = {
    life: { unit: t.play.life, remove: t.play.removeLife, add: t.play.addLife },
    shield: { unit: t.play.shields, remove: t.play.removeShield, add: t.play.addShield },
    tokens: { unit: t.play.tokens, remove: t.play.removeToken, add: t.play.addToken },
    nemesisTokens: {
      unit: t.play.nemesisTokenCount,
      remove: t.play.removeNemesisToken,
      add: t.play.addNemesisToken,
    },
    pileCards: {
      unit: t.play.pileCards,
      remove: t.play.removePileCard,
      add: t.play.addPileCard,
    },
  }[counter];
  return (
    <>
      <button
        type="button"
        aria-label={format(labels.remove, { name })}
        aria-disabled={value === null || value <= min}
        onClick={() => onChange(-1)}
        className={`${HALF} left-0 justify-start bg-linear-to-r`}
      >
        −
      </button>
      <button
        type="button"
        aria-label={format(labels.add, { name })}
        aria-disabled={value !== null && value >= max}
        onClick={() => onChange(1)}
        className={`${HALF} right-0 justify-end bg-linear-to-l`}
      >
        +
      </button>
      <strong
        aria-live="polite"
        className={`pointer-events-none relative flex items-center gap-1 leading-none font-bold text-white ${className}`}
      >
        {icon}
        <span aria-hidden="true">
          {value ?? '?'}
          {showMax && <span className="text-[13px] font-semibold text-slate-300">/{max}</span>}
        </span>
        <span className="sr-only">
          {label ?? format(labels.unit, { name, n: value ?? '?', max })}
        </span>
        {badge}
      </strong>
    </>
  );
}
