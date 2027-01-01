import type { ExtraPile } from '@domain/battle/ExtraPile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { ExtraPileIcon } from '../icons';
import { EXTRA_PILE_LOOK } from './extraPileLooks';

interface ExtraPileButtonProps {
  pile: ExtraPile;
  /** Opens the market, where every pile then gives a card to the extra pile with one tap. */
  onFill: () => void;
  /** Size of the tile. */
  className: string;
}

/** The extra pile, beside the life of the nemesis: how many cards it has. A tap adds some to it. */
export function ExtraPileButton({
  pile: { rule, cards },
  onFill,
  className,
}: ExtraPileButtonProps) {
  const words = useMessages().extraPile[rule.type];
  return (
    <button
      type="button"
      aria-label={`${words.fillCards}, ${format(words.count, { n: cards.length })}`}
      onClick={onFill}
      className={`flex shrink-0 items-center justify-center gap-1 rounded-xl border px-1.5 text-[22px] font-bold hover:bg-[#4d0f2d] ${EXTRA_PILE_LOOK} ${className}`}
    >
      <ExtraPileIcon className="size-5 text-rose-300 wide:size-6" />
      <span className="text-white">{cards.length}</span>
    </button>
  );
}
