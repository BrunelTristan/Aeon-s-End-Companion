import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from '../Sheet';

const BUTTON = 'min-h-12 flex-1 rounded-2xl text-base font-bold text-white';

/** Asks before leaving the game: nothing brings it back. */
export function QuitSheet({ onQuit, onClose }: { onQuit: () => void; onClose: () => void }) {
  const t = useMessages();
  return (
    <Sheet title={t.play.quitTitle} onClose={onClose}>
      <p className="mb-4 text-slate-300">{t.play.quitText}</p>
      <div className="flex gap-2.5">
        <button type="button" onClick={onClose} className={`${BUTTON} bg-slate-700`}>
          {t.play.keepPlaying}
        </button>
        <button type="button" onClick={onQuit} className={`${BUTTON} bg-rose-700`}>
          {t.play.quitConfirm}
        </button>
      </div>
    </Sheet>
  );
}
