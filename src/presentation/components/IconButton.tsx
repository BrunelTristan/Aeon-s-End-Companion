import type { ReactNode } from 'react';
import { Tooltip } from './Tooltip';
import { useHold } from './useHold';

interface IconButtonProps {
  /** What the button does, in a tooltip. */
  tooltip: string;
  /** The accessible name, when the tooltip does not say what the button acts on. */
  label?: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** For a button that stays on until it is used again. */
  pressed?: boolean;
  className?: string;
}

/** A button with only an icon. Its text shows on hover or keyboard focus, or when it is held. */
export function IconButton({
  tooltip,
  label = tooltip,
  icon,
  onClick,
  disabled = false,
  pressed,
  className = 'border-slate-600 text-slate-200',
}: IconButtonProps) {
  const { held, handlers } = useHold(onClick);
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      aria-pressed={pressed}
      {...handlers}
      className={`group relative flex size-11 shrink-0 items-center justify-center rounded-[10px] border select-none [-webkit-touch-callout:none] enabled:hover:bg-slate-800 disabled:cursor-default disabled:border-slate-800 disabled:text-slate-600 ${className}`}
    >
      {icon}
      <Tooltip text={tooltip} held={held} className="bottom-full z-10 mb-1.5 whitespace-nowrap" />
    </button>
  );
}
