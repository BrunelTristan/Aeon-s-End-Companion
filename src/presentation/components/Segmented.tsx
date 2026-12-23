interface SegmentedProps<T extends string | number> {
  label: string;
  options: readonly { readonly value: T; readonly label: string }[];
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
    <div role="group" aria-label={label} className="flex rounded-xl bg-slate-800 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-11 min-w-11 flex-1 rounded-lg px-2 text-sm font-semibold text-slate-300 aria-pressed:bg-violet-600 aria-pressed:text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
