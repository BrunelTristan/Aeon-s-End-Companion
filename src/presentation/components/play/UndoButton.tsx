import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { UndoIcon } from '../icons';
import { Tooltip } from '../Tooltip';
import { useHold } from '../useHold';

interface UndoButtonProps {
  /** What the last action was; null when no action is left to undo. */
  lastAction: string | null;
  onUndo: () => void;
}

/** Undoes the last action of the game, whatever it was, and says which one. Sits beside the menu. */
export function UndoButton({ lastAction, onUndo }: UndoButtonProps) {
  const t = useMessages();
  const { held, handlers } = useHold(onUndo);
  const text =
    lastAction === null ? t.play.nothingToUndo : format(t.play.undo, { action: lastAction });
  return (
    <button
      type="button"
      aria-label={text}
      // Not `disabled`: the keyboard keeps its place after the last undo.
      aria-disabled={lastAction === null}
      {...handlers}
      className="group relative flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-slate-300 select-none [-webkit-touch-callout:none] aria-disabled:cursor-default aria-disabled:text-slate-600 wide:not-aria-disabled:hover:bg-slate-800"
    >
      <UndoIcon />
      {/* Below, as the button is at the top of the screen. On a phone it stops before the left edge. */}
      <Tooltip
        text={text}
        held={held}
        className="top-full z-30 mt-1 w-max max-w-[min(20rem,calc(100vw-3.5rem))] text-left"
      />
    </button>
  );
}
