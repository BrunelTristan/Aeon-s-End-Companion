import type { DeckTier } from '@domain/battle/NemesisDeck';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

/** The tiers as printed on the back of the cards. */
const NUMERALS: Readonly<Record<DeckTier, string>> = { 1: 'I', 2: 'II', 3: 'III' };

interface TierBadgeProps {
  tier: DeckTier;
  className?: string;
}

/** The tier of a nemesis card, as in the deck bar. */
export function TierBadge({ tier, className = 'bg-rose-300 text-[#200618]' }: TierBadgeProps) {
  const t = useMessages();
  return (
    <strong
      className={`inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-[5px] px-0.75 text-xs ${className}`}
    >
      <span aria-hidden="true">{NUMERALS[tier]}</span>
      <span className="sr-only">{format(t.play.tier, { tier })}</span>
    </strong>
  );
}
