import type { SidePile } from '@domain/battle/SidePile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { SidePileIcon } from '../icons';
import { SIDE_PILE_LOOK, SUFFER_LOOK } from './sidePileLooks';

export interface SidePileActions {
  /** Shows the window that gives the side cards to the mages. */
  onOpenSidePile: () => void;
  /** Gravehold suffers damage instead of a side card to gain. */
  onSufferEmptySidePile: () => void;
}

interface SidePileButtonProps extends SidePileActions {
  pile: SidePile;
  /** Size of the tile. */
  className: string;
}

/**
 * The side cards that the players gain, beside the life of the nemesis: how many are left. A tap gives
 * them to the mages. Once the pile is empty, it deals the damage that replaces a card instead.
 */
export function SidePileButton({
  pile: { rule, cards },
  onOpenSidePile,
  onSufferEmptySidePile,
  className,
}: SidePileButtonProps) {
  const t = useMessages();
  const words = t.sidePile[rule.type];
  if (cards.length === 0) {
    return (
      <button
        type="button"
        aria-label={format(words.suffer, { n: rule.emptyDamage })}
        onClick={onSufferEmptySidePile}
        className={`flex shrink-0 flex-col items-center justify-center rounded-xl border px-1.5 font-bold ${SUFFER_LOOK} ${className}`}
      >
        <span className="text-[11px] leading-tight wide:text-xs">{t.play.gravehold}</span>
        <span className="text-xl leading-none">−{rule.emptyDamage}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={format(words.count, { n: cards.length })}
      onClick={onOpenSidePile}
      className={`flex shrink-0 items-center justify-center gap-1 rounded-xl border px-1.5 text-[22px] font-bold text-white hover:bg-teal-900 ${SIDE_PILE_LOOK} ${className}`}
    >
      <SidePileIcon className="size-5 text-teal-300 wide:size-6" />
      {cards.length}
    </button>
  );
}
