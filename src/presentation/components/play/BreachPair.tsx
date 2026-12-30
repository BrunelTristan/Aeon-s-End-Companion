import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { LinkIcon } from '../icons';
import { pairNumerals } from './breachNumeral';

interface BreachBarProps {
  /** From the ring on the left to the one on the right, or from the one above to the one below. */
  direction: 'row' | 'list';
}

/** Joins the rings of two breaches held by the same spell. It belongs to the first breach. */
export const BreachBar = ({ direction }: BreachBarProps) => (
  <span
    className={`absolute bg-amber-300 ${
      direction === 'row'
        ? 'top-4.75 left-[calc(50%+1.375rem)] h-4 w-[calc(100%-2.75rem)]'
        : 'top-[calc(50%+1.25rem)] -bottom-2.5 left-3.75 w-3.5'
    }`}
  />
);

interface PrepOverTwoButtonProps extends BreachBarProps {
  /** Two adjacent breaches, by index. */
  pair: readonly [number, number];
  onPrep: () => void;
}

/**
 * Preps the picked spell over two breaches. It belongs to the first one, and is between them: on a
 * row, all the space from the middle of a ring to the middle of the next can be tapped.
 */
export function PrepOverTwoButton({ pair, onPrep, direction }: PrepOverTwoButtonProps) {
  const t = useMessages();
  const { breach, next } = pairNumerals(pair);
  const text = format(t.play.prepOverTwo, { breach, next });
  return direction === 'row' ? (
    <button
      type="button"
      onClick={onPrep}
      className="group absolute inset-y-0 left-1/2 z-10 flex w-full flex-col items-center pt-3 text-xs leading-tight font-bold text-violet-200"
    >
      <span className="mb-3 flex size-7.5 items-center justify-center rounded-[10px] bg-violet-600 text-white group-hover:bg-violet-500">
        <LinkIcon className="size-5" />
      </span>
      <span aria-hidden="true">
        {breach} – {next}
      </span>
      <span className="sr-only">{text}</span>
    </button>
  ) : (
    <button
      type="button"
      onClick={onPrep}
      className="relative top-6.5 z-10 flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[10px] border border-violet-400 bg-violet-900 px-1.5 text-[13px] leading-tight font-bold text-violet-50 hover:bg-violet-800"
    >
      <LinkIcon className="size-5 shrink-0 rotate-90" />
      {text}
    </button>
  );
}
