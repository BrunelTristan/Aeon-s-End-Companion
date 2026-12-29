import type { ReactNode } from 'react';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { HALF } from './counterStyles';

interface SplitCounterProps {
  /** Whose life, shields or tokens they are, or which nemesis token, for the names of the buttons. */
  name: string;
  counter?: CardCounter | 'nemesisTokens';
  /** Null when the card's text has yet to set it. */
  value: number | null;
  /** The most they can have, if there is a limit. */
  max?: number;
  onChange: (change: number) => void;
  /** Size and look of the number. */
  className: string;
  /** Shown before the number. */
  icon?: ReactNode;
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
  max = Infinity,
  onChange,
  className,
  icon,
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
  }[counter];
  return (
    <>
      <button
        type="button"
        aria-label={format(labels.remove, { name })}
        aria-disabled={!value}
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
        <span aria-hidden="true">{value ?? '?'}</span>
        <span className="sr-only">{format(labels.unit, { name, n: value ?? '?' })}</span>
      </strong>
    </>
  );
}
