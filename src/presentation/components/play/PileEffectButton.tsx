import { useState } from 'react';
import {
  hasBroughtBack,
  lastDiscarded,
  printedCard,
  type NemesisPlay,
} from '@domain/battle/NemesisPlay';
import type { PileEffect } from '@domain/catalog/NemesisCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import type { PileActions } from './tableProps';
import { TierBadge } from './TierBadge';
import { useFindNemesisCard } from './useFindNemesisCard';

interface PileEffectButtonProps extends PileActions {
  effect: PileEffect;
  play: NemesisPlay;
}

/** Does what the card being resolved says about the nemesis deck or its discard pile. */
export function PileEffectButton({
  effect,
  play,
  onDiscardTop,
  onReturnCard,
}: PileEffectButtonProps) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindNemesisCard();
  /** The cards this button discarded, to count their tiers. */
  const [discardedIds, setDiscardedIds] = useState<readonly string[]>([]);

  const look =
    'mt-2 min-h-11 w-full rounded-lg border border-current px-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40';

  if (effect === 'discard-top') {
    const [next] = play.deck;
    // Not read from the discard pile: a card may go to the bottom of the deck instead.
    const discarded = discardedIds.flatMap((id) => {
      const card = find(id);
      const printed = printedCard(play, id);
      return card && printed ? [{ card, tier: printed.tier }] : [];
    });
    return (
      <>
        <button
          type="button"
          disabled={!next}
          onClick={() => {
            if (next) setDiscardedIds([...discardedIds, next.cardId]);
            onDiscardTop();
          }}
          className={look}
        >
          {t.play.discardTop}
        </button>
        <p aria-live="polite" className="flex flex-wrap items-center gap-x-1.5 text-sm">
          {discarded.length > 0 && <span className="mt-1.5">{t.play.discardedNow}</span>}
          {discarded.map(({ card, tier }, index) => (
            <span key={index} className="mt-1.5 flex items-center gap-1 font-semibold">
              {localize(card.name)} <TierBadge tier={tier} />
            </span>
          ))}
        </p>
      </>
    );
  }

  const index = lastDiscarded(play, effect === 'return-attack' ? 'attack' : 'minion');
  const card = find(play.discarded[index ?? -1]?.cardId ?? '');
  // The effect brings back one card only.
  if (!card || index === null || hasBroughtBack(play)) {
    return null;
  }
  return (
    <button type="button" onClick={() => onReturnCard(index)} className={look}>
      {format(t.play.putBackNamed, { name: localize(card.name) })}
    </button>
  );
}
