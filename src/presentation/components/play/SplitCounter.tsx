import type { ReactNode } from 'react';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

interface SplitCounterProps {
  /** Whose life, shields or tokens they are, for the names of the buttons. */
  name: string;
  counter?: CardCounter;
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

/** At a limit only the symbol fades: both halves of the tile must keep the same look. */
const HALF =
  'absolute inset-y-0 flex w-1/2 items-center from-slate-950/72 to-transparent to-85% px-2 text-2xl font-bold text-white -outline-offset-2 aria-disabled:cursor-default aria-disabled:text-white/30 aria-disabled:text-shadow-none text-shadow-[0_0_5px_#000] wide:px-3.5 wide:text-3xl';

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
        <span className="sr-only">{format(labels.unit, { n: value ?? '?' })}</span>
      </strong>
    </>
  );
}
