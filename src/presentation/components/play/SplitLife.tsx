import type { ReactNode } from 'react';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

interface SplitLifeProps {
  /** Whose life it is, for the names of the buttons. */
  name: string;
  life: number;
  /** The most life they can have, if there is a limit. */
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
 * The inside of a tile showing a life total: the left half removes life, the right half adds some.
 * The tile around it must be `relative` and centre its content.
 */
export function SplitLife({
  name,
  life,
  max = Infinity,
  onChange,
  className,
  icon,
}: SplitLifeProps) {
  const t = useMessages();
  return (
    <>
      <button
        type="button"
        aria-label={format(t.play.removeLife, { name })}
        aria-disabled={life <= 0}
        onClick={() => onChange(-1)}
        className={`${HALF} left-0 justify-start bg-linear-to-r`}
      >
        −
      </button>
      <button
        type="button"
        aria-label={format(t.play.addLife, { name })}
        aria-disabled={life >= max}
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
        {life}
      </strong>
    </>
  );
}
