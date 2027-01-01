import { useId } from 'react';
import { Tooltip } from './Tooltip';
import { useHold } from './useHold';

interface SegmentedProps<T extends string | number> {
  label: string;
  /** With a hint, an option says more on hover or keyboard focus, or when it is held. */
  options: readonly { readonly value: T; readonly label: string; readonly hint?: string }[];
  /** null when no option is selected. */
  value: T | null;
  onChange: (value: T) => void;
}

/** A row of toggle buttons where one option is selected. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="relative flex rounded-xl bg-slate-800 p-1">
      {options.map((option) => (
        <SegmentButton
          key={option.value}
          label={option.label}
          hint={option.hint}
          pressed={option.value === value}
          onClick={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}

interface SegmentButtonProps {
  label: string;
  hint: string | undefined;
  pressed: boolean;
  onClick: () => void;
}

function SegmentButton({ label, hint, pressed, onClick }: SegmentButtonProps) {
  const { held, handlers } = useHold(onClick);
  const hintId = useId();
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-describedby={hint && hintId}
      {...(hint ? handlers : { onClick })}
      className="group min-h-11 min-w-11 flex-1 rounded-lg px-2 text-sm font-semibold text-slate-300 select-none [-webkit-touch-callout:none] aria-pressed:bg-violet-600 aria-pressed:text-white"
    >
      {label}
      {/* Placed from the whole row, so that it never leaves a narrow screen. */}
      {hint && (
        <Tooltip
          id={hintId}
          text={hint}
          held={held}
          className="top-full left-0 z-10 mx-auto mt-1.5 w-fit max-w-full"
        />
      )}
    </button>
  );
}
