import { useId } from 'react';

interface ToggleProps {
  label: string;
  /** What it changes, in one or two sentences. */
  description: string;
  on: boolean;
  onChange: (on: boolean) => void;
}

/** A setting that is on or off. The whole line can be tapped. */
export function Toggle({ label, description, on, onChange }: ToggleProps) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-description`}
      onClick={() => onChange(!on)}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-left hover:bg-slate-800"
    >
      <span className="min-w-0 flex-1">
        <span id={`${id}-label`} className="block font-semibold text-slate-100">
          {label}
        </span>
        <span id={`${id}-description`} className="block text-sm text-slate-400">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors ${on ? 'justify-end border-violet-500 bg-violet-600' : 'border-slate-500 bg-slate-800'}`}
      >
        <span className={`size-5.5 rounded-full ${on ? 'bg-white' : 'bg-slate-400'}`} />
      </span>
    </button>
  );
}
