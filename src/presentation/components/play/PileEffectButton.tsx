import { useState } from 'react';
import { hasBroughtBack, lastDiscarded, type NemesisPlay } from '@domain/battle/NemesisPlay';
import type { PileEffect } from '@domain/catalog/NemesisCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import type { PileActions } from './tableProps';
import { TierBadge } from './TierBadge';
import { useDiscardedCards } from './useDiscardedCards';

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
  const cards = useDiscardedCards(play);
  /** The cards this button discarded, to count their tiers. */
  const [discardedIds, setDiscardedIds] = useState<readonly string[]>([]);

  const look =
    'mt-2 min-h-11 w-full rounded-lg border border-current px-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40';

  if (effect === 'discard-top') {
    const [next] = play.deck;
    const discarded = cards.filter(({ card }) => discardedIds.includes(card.id)).reverse();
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
          {discarded.map(({ card, state }) => (
            <span key={card.id} className="mt-1.5 flex items-center gap-1 font-semibold">
              {localize(card.name)} <TierBadge tier={state.tier} />
            </span>
          ))}
        </p>
      </>
    );
  }

  const index = lastDiscarded(play, effect === 'return-attack' ? 'attack' : 'minion');
  const card = cards.find((discarded) => discarded.index === index)?.card;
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
