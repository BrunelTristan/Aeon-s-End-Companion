import { useEffect, useRef } from 'react';
import { awaitsNewCard, currentCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { NemesisCardPanel } from './NemesisCardPanel';
import { NemesisCardRow } from './NemesisCardRow';
import { NemesisCardTile } from './NemesisCardTile';
import { NewCardPlaceholder } from './NewCardPlaceholder';
import { pileEffectButtonFor } from './pileEffectButtonFor';
import type { TableProps } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';

interface PhoneNemesisCardsProps extends Pick<
  TableProps,
  'onChangeCard' | 'onOpenCard' | 'onDiscardTop' | 'onReturnCard'
> {
  play: NemesisPlay;
  /** Small tiles, even during the nemesis turn. */
  reduced: boolean;
}

/**
 * The nemesis cards on a phone. During the nemesis turn, the card to resolve is shown in full and
 * the others on one line, except those that just came back from the discard pile. The rest of the time, or when reduced, each card is a small tile.
 */
export function PhoneNemesisCards({
  play,
  reduced,
  onChangeCard,
  onOpenCard,
  onDiscardTop,
  onReturnCard,
}: PhoneNemesisCardsProps) {
  const t = useMessages();
  const cards = useCardsInPlay(play);
  const currentItem = useRef<HTMLLIElement>(null);
  const current = currentCard(play);
  const resolved = play.turn?.resolved;

  // With many cards in play, the one to resolve may be out of sight.
  useEffect(() => {
    if (current !== null) currentItem.current?.scrollIntoView?.({ block: 'nearest' });
  }, [current, resolved, reduced]);

  const newCard = awaitsNewCard(play) && (
    // Alone on its line of tiles, it takes both columns.
    <li className="odd:col-span-2">
      <NewCardPlaceholder play={play} />
    </li>
  );

  if (!play.turn || reduced) {
    if (cards.length === 0 && !newCard) return null;
    return (
      <ol aria-label={t.play.cardsInPlay} className="grid grid-cols-2 gap-2">
        {cards.map((seen) => (
          <li key={seen.card.id} aria-current={seen.status === 'current' ? 'step' : undefined}>
            <NemesisCardTile
              seen={seen}
              onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
              onOpen={() => onOpenCard(seen.card.id)}
            />
          </li>
        ))}
        {newCard}
      </ol>
    );
  }

  return (
    <ol aria-label={t.play.cardsInPlay} className="flex flex-col gap-2">
      {cards.map((seen) =>
        seen.status === 'current' || (seen.broughtBack && seen.status === 'waiting') ? (
          <li
            key={seen.card.id}
            ref={seen.status === 'current' ? currentItem : undefined}
            aria-current={seen.status === 'current' ? 'step' : undefined}
          >
            <NemesisCardPanel
              seen={seen}
              tokenRemoved={
                seen.status === 'current' && seen.state.type === 'power' && !play.turn?.revealed
              }
              tokensEditable={false}
              effect={pileEffectButtonFor(seen, play, { onDiscardTop, onReturnCard })}
              onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
            />
          </li>
        ) : (
          <li key={seen.card.id}>
            <NemesisCardRow seen={seen} />
          </li>
        ),
      )}
      {newCard}
    </ol>
  );
}
