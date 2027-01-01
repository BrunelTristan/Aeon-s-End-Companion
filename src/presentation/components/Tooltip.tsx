interface TooltipProps {
  /** For a button described by its tooltip, when its name says less. */
  id?: string;
  text: string;
  /** The button is held on a touch screen (see useHold). */
  held: boolean;
  /** Its place and width. */
  className: string;
}

/**
 * What a button does, on hover, keyboard focus or hold. The button around it must be a `group`, and
 * say the same in its accessible name or description. The nearest `relative` element places it.
 */
export function Tooltip({ id, text, held, className }: TooltipProps) {
  return (
    <span
      id={id}
      aria-hidden="true"
      className={`pointer-events-none absolute right-0 rounded-lg bg-slate-100 px-2 py-1 text-[13px] font-semibold text-slate-900 group-hover:block group-focus-visible:block ${held ? 'block' : 'hidden'} ${className}`}
    >
      {text}
    </span>
  );
}
