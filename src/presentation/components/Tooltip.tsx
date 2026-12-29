interface TooltipProps {
  text: string;
  /** The button is held on a touch screen (see useHold). */
  held: boolean;
  /** Its place and width. */
  className: string;
}

/**
 * What an icon button does, on hover, keyboard focus or hold. The button around it must be a
 * relative `group`, and say the same in its accessible name.
 */
export function Tooltip({ text, held, className }: TooltipProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute right-0 rounded-lg bg-slate-100 px-2 py-1 text-[13px] font-semibold text-slate-900 group-hover:block group-focus-visible:block ${held ? 'block' : 'hidden'} ${className}`}
    >
      {text}
    </span>
  );
}
