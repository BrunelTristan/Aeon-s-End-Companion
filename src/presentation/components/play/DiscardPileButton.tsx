import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { CardsIcon } from '../icons';

interface DiscardPileButtonProps {
  /** How many nemesis cards are discarded. */
  count: number;
  onOpen: () => void;
}

/** The nemesis discard pile beside the deck bar: how many cards it has. Opens the nemesis cards. */
export function DiscardPileButton({ count, onOpen }: DiscardPileButtonProps) {
  const t = useMessages();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={format(t.play.openDiscardPile, { n: count })}
      onClick={onOpen}
      className="flex h-11 min-w-15.5 shrink-0 items-center justify-center gap-1.5 rounded-[10px] border border-rose-800 bg-[#3b0a22] px-2 text-[17px] font-bold text-rose-100 hover:bg-[#4d0f2d]"
    >
      <CardsIcon className="size-4.5" />
      {count}
    </button>
  );
}
