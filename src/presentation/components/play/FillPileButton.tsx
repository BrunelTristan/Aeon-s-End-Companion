import type { ExtraPile } from '@domain/battle/ExtraPile';
import { useMessages } from '@presentation/i18n/useMessages';

interface FillPileButtonProps {
  pile: ExtraPile;
  onFill: () => void;
}

/** On the extra pile: every pile of the market then gives it a card with one tap. */
export function FillPileButton({ pile: { rule }, onFill }: FillPileButtonProps) {
  const words = useMessages().extraPile[rule.type];
  return (
    <button
      type="button"
      aria-label={words.fillCards}
      onClick={onFill}
      className="size-full bg-rose-800 text-sm font-bold text-white -outline-offset-2 hover:bg-rose-700"
    >
      {words.fill}
    </button>
  );
}
