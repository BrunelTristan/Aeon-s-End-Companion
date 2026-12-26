import type { TurnOrderCard } from '@domain/turn-order/TurnOrder';
import { useMessages } from '@presentation/i18n/useMessages';
import { describeTurnCard } from './describeTurnCard';

interface TurnCardProps {
  /** Null for a card face down. */
  card: TurnOrderCard | null;
  /** The card of the current turn is outlined. */
  current?: boolean;
  /** Another card covers its right side: the number stays in the part that shows. */
  covered?: boolean;
  className?: string;
}

/** A small turn order card, decorative: what holds it says its name. */
export function TurnCard({
  card,
  current = false,
  covered = false,
  className = '',
}: TurnCardProps) {
  const t = useMessages();
  const look = card && describeTurnCard(card, t);
  return (
    <span
      aria-hidden="true"
      className={`flex h-10 w-8 shrink-0 items-center rounded-lg text-[15px] font-extrabold wide:h-11 wide:w-8.5 ${look?.style ?? 'border border-slate-500 bg-card-back'} ${current ? 'outline-2 outline-offset-1 outline-violet-400' : ''} ${className}`}
    >
      <span className={`text-center ${covered ? 'w-4.5' : 'w-full'}`}>{look?.short}</span>
    </span>
  );
}
