import type { ReactNode } from 'react';
import type { DeckTier } from '@domain/battle/NemesisDeck';
import { useMessages } from '@presentation/i18n/useMessages';
import { PilePlace } from './PilePlace';
import { TierBadge } from './TierBadge';

interface HiddenCardItemProps {
  /** The tier on the back of a nemesis card. */
  tier?: DeckTier;
  place: string;
  isEnd: boolean;
  /** Icon buttons. */
  actions: ReactNode;
}

/** A card face down: at most its tier is known. */
export function HiddenCardItem({ tier, place, isEnd, actions }: HiddenCardItemProps) {
  const t = useMessages();
  return (
    <li className="flex items-center gap-2 py-0.5">
      <PilePlace place={place} isEnd={isEnd} />
      <span className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-sm border-l-4 border-slate-600 pl-2.5 text-[15px] font-semibold text-slate-400">
        {tier !== undefined && (
          <TierBadge tier={tier} className="h-5! min-w-6! bg-rose-300 text-[#200618]" />
        )}
        {t.play.hiddenCard}
      </span>
      {actions}
    </li>
  );
}
