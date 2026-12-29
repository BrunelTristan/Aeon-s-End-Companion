import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from './Sheet';

const BUTTON = 'min-h-12 flex-1 rounded-2xl text-base font-bold text-white';

interface NewGameSheetProps {
  /** The nemesis of the game in progress. */
  nemesis: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before preparing another game: drawing it replaces the game in progress. */
export function NewGameSheet({ nemesis, onConfirm, onClose }: NewGameSheetProps) {
  const t = useMessages();
  return (
    <Sheet title={t.home.newGameTitle} onClose={onClose}>
      <p className="mb-4 text-slate-300">{format(t.home.newGameText, { nemesis })}</p>
      <div className="flex gap-2.5">
        <button type="button" onClick={onClose} className={`${BUTTON} bg-slate-700`}>
          {t.home.keepGame}
        </button>
        <button type="button" onClick={onConfirm} className={`${BUTTON} bg-rose-700`}>
          {t.home.newGame}
        </button>
      </div>
    </Sheet>
  );
}
