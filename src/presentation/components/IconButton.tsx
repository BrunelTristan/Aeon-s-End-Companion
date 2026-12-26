import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

const HOLD_MS = 450;

interface IconButtonProps {
  /** What the button does, in a tooltip. */
  tooltip: string;
  /** The accessible name, when the tooltip does not say what the button acts on. */
  label?: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * A button with only an icon. Its text shows on hover or keyboard focus. A touch screen has no
 * hover: holding the button shows the text, without doing the action.
 */
export function IconButton({
  tooltip,
  label = tooltip,
  icon,
  onClick,
  disabled = false,
  className = 'border-slate-600 text-slate-200',
}: IconButtonProps) {
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The release of a held button must not count as a click. */
  const skipClick = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const press = ({ pointerType }: PointerEvent) => {
    skipClick.current = false;
    if (pointerType === 'mouse') return;
    timer.current = setTimeout(() => {
      skipClick.current = true;
      setHeld(true);
    }, HOLD_MS);
  };
  const release = () => {
    clearTimeout(timer.current);
    setHeld(false);
  };
  const click = () => {
    if (skipClick.current) skipClick.current = false;
    else onClick();
  };

  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={click}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onContextMenu={(event) => event.preventDefault()}
      className={`group relative flex size-11 shrink-0 items-center justify-center rounded-[10px] border select-none [-webkit-touch-callout:none] enabled:hover:bg-slate-800 disabled:cursor-default disabled:border-slate-800 disabled:text-slate-600 ${className}`}
    >
      {icon}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-full z-10 mb-1.5 rounded-lg bg-slate-100 px-2 py-1 text-[13px] font-semibold whitespace-nowrap text-slate-900 group-hover:block group-focus-visible:block ${held ? 'block' : 'hidden'}`}
      >
        {tooltip}
      </span>
    </button>
  );
}
