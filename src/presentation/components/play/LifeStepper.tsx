import type { ReactNode } from 'react';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

interface LifeStepperProps {
  /** Whose life it is, for the names of the buttons. */
  name: string;
  life: number;
  /** The most life they can have, if there is a limit. */
  max?: number;
  /** The life total, as shown between the buttons. */
  children: ReactNode;
  onChange: (change: number) => void;
  /** Button width, as a class. */
  buttonWidth: string;
  className: string;
}

/** See-through − and + buttons around a life total. A button fades when life is at its limit. */
export function LifeStepper({
  name,
  life,
  max = Infinity,
  children,
  onChange,
  buttonWidth,
  className,
}: LifeStepperProps) {
  const t = useMessages();
  const button = `flex h-11.5 shrink-0 items-center justify-center rounded-xl border border-white/32 bg-slate-950/22 text-[26px] leading-none font-bold text-white text-shadow-[0_0_5px_rgb(0_0_0/0.9)] not-aria-disabled:hover:bg-white/10 aria-disabled:cursor-default aria-disabled:opacity-30 ${buttonWidth}`;
  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        aria-label={format(t.play.removeLife, { name })}
        aria-disabled={life <= 0}
        onClick={() => onChange(-1)}
        className={button}
      >
        −
      </button>
      <strong
        aria-live="polite"
        className="flex items-center justify-center gap-1.5 leading-none font-bold text-slate-50"
      >
        {children}
      </strong>
      <button
        type="button"
        aria-label={format(t.play.addLife, { name })}
        aria-disabled={life >= max}
        onClick={() => onChange(1)}
        className={button}
      >
        +
      </button>
    </div>
  );
}
