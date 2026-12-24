import { useMessages } from '@presentation/i18n/useMessages';
import { DiceIcon, LockIcon } from './icons';

interface RedrawControlProps {
  /** The players chose this item: it is locked, not drawn. */
  chosen: boolean;
  label: string;
  busy: boolean;
  onRedraw: () => void;
}

/** Draws a random item again, or marks one that the players chose. */
export function RedrawControl({ chosen, label, busy, onRedraw }: RedrawControlProps) {
  const t = useMessages();
  if (chosen) {
    return (
      <span
        role="img"
        aria-label={t.game.chosen}
        className="flex min-h-11 min-w-11 items-center justify-center text-violet-300"
      >
        <LockIcon width={20} height={20} />
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      disabled={busy}
      onClick={onRedraw}
      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-200 disabled:opacity-60 wide:hover:bg-slate-700"
    >
      <DiceIcon />
    </button>
  );
}
