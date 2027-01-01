import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

interface DrawTurnButtonProps {
  cardsLeft: number;
  /** The players have something to do first, which the table says. */
  disabled: boolean;
  onDraw: () => void;
}

/** Draws the next turn. When no card is left, the deck is shuffled first: nothing to do differently. */
export function DrawTurnButton({ cardsLeft, disabled, onDraw }: DrawTurnButtonProps) {
  const t = useMessages();
  const left = cardsLeft === 1 ? t.play.cardLeft : format(t.play.cardsLeft, { n: cardsLeft });
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onDraw}
      className="min-h-12 min-w-0 flex-1 rounded-xl bg-violet-600 px-1 text-[15px] leading-tight font-bold text-white disabled:bg-slate-800 disabled:text-slate-400 wide:flex-none wide:px-5"
    >
      {t.play.drawTurn} <span className="block text-xs font-medium">{left}</span>
    </button>
  );
}
