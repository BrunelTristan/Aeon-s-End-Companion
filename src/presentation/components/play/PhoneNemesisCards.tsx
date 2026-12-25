import { useEffect, useRef } from 'react';
import { awaitsNewCard, currentCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { NemesisCardPanel } from './NemesisCardPanel';
import { NemesisCardRow } from './NemesisCardRow';
import { NemesisCardTile } from './NemesisCardTile';
import { NewCardPlaceholder } from './NewCardPlaceholder';
import type { TableProps } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';

interface PhoneNemesisCardsProps extends Pick<TableProps, 'onChangeCard' | 'onOpenCard'> {
  play: NemesisPlay;
}

/**
 * The nemesis cards on a phone. During the nemesis turn, the card to resolve is shown in full and
 * the others on one line. The rest of the time, each card is a small tile.
 */
export function PhoneNemesisCards({ play, onChangeCard, onOpenCard }: PhoneNemesisCardsProps) {
  const t = useMessages();
  const cards = useCardsInPlay(play);
  const currentItem = useRef<HTMLLIElement>(null);
  const current = currentCard(play);
  const resolved = play.turn?.resolved;

  // With many cards in play, the one to resolve may be out of sight.
  useEffect(() => {
    if (current !== null) currentItem.current?.scrollIntoView?.({ block: 'nearest' });
  }, [current, resolved]);

  if (!play.turn) {
    if (cards.length === 0) return null;
    return (
      <ol aria-label={t.play.cardsInPlay} className="grid grid-cols-2 gap-2">
        {cards.map((seen) => (
          <li key={seen.card.id}>
            <NemesisCardTile
              seen={seen}
              onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
              onOpen={() => onOpenCard(seen.card.id)}
            />
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol aria-label={t.play.cardsInPlay} className="flex flex-col gap-2">
      {cards.map((seen) =>
        seen.status === 'current' ? (
          <li key={seen.card.id} ref={currentItem} aria-current="step">
            <NemesisCardPanel
              seen={seen}
              tokenRemoved={seen.state.type === 'power' && !play.turn?.revealed}
              onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
            />
          </li>
        ) : (
          <li key={seen.card.id}>
            <NemesisCardRow seen={seen} />
          </li>
        ),
      )}
      {awaitsNewCard(play) && (
        <li>
          <NewCardPlaceholder />
        </li>
      )}
    </ol>
  );
}
