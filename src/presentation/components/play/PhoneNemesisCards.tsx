import { Fragment, useEffect, useRef } from 'react';
import type { ExtraPile } from '@domain/battle/ExtraPile';
import { awaitsNewCard, currentCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { FillPileEffect } from './FillPileEffect';
import { NemesisCardPanel } from './NemesisCardPanel';
import { NemesisCardRow } from './NemesisCardRow';
import { NemesisCardTile } from './NemesisCardTile';
import { NewCardPlaceholder } from './NewCardPlaceholder';
import { pileEffectButtonFor } from './pileEffectButtonFor';
import { SideCardPanel } from './SideCardPanel';
import { SideCardPlaceholder } from './SideCardPlaceholder';
import type { TableProps } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';
import type { ShownSideDeck } from './useShownSideDeck';

interface PhoneNemesisCardsProps extends Pick<
  TableProps,
  | 'onOpenFilling'
  | 'onLoseSideCardTokens'
  | 'onChangeCard'
  | 'onOpenCard'
  | 'onDiscardTop'
  | 'onReturnCard'
> {
  play: NemesisPlay;
  /** Null for a nemesis without a side deck. */
  sideDeck: ShownSideDeck | null;
  /** Null for a nemesis that adds no pile to the market. */
  extraPile: ExtraPile | null;
  /** Small tiles, even during the nemesis turn. */
  reduced: boolean;
}

/**
 * The nemesis cards on a phone. During the nemesis turn, the card to resolve is shown in full and
 * the others on one line, except those that just came back from the discard pile. The rest of the time, or when reduced, each card is a small tile. A side card is always in full: the players need its text to
 * change the life of a mage.
 */
export function PhoneNemesisCards({
  play,
  sideDeck,
  extraPile,
  reduced,
  onOpenFilling,
  onLoseSideCardTokens,
  onChangeCard,
  onOpenCard,
  onDiscardTop,
  onReturnCard,
}: PhoneNemesisCardsProps) {
  const t = useMessages();
  const sideCard = sideDeck?.current ?? null;
  const cards = useCardsInPlay(play, sideCard?.state);
  const currentItem = useRef<HTMLLIElement>(null);
  const current = currentCard(play);
  const resolved = play.turn?.resolved;

  // With many cards in play, the one to resolve may be out of sight.
  useEffect(() => {
    if (current !== null) currentItem.current?.scrollIntoView?.({ block: 'nearest' });
  }, [current, resolved, reduced, sideCard?.state]);

  const newCard = awaitsNewCard(play) && (
    // Alone on its line of tiles, it takes both columns.
    <li className="odd:col-span-2">
      <NewCardPlaceholder play={play} />
    </li>
  );

  const sideCardItem = sideCard && sideDeck && (
    <li ref={currentItem} aria-current="step" className="col-span-2">
      <SideCardPanel sideCard={sideCard} sideDeck={sideDeck} onLoseTokens={onLoseSideCardTokens} />
    </li>
  );
  const sideCardAfter = (cardId: string) => sideCard?.state.by === cardId && sideCardItem;
  /** The side card at the end of the turn, or what keeps its place. */
  const lastSideCard =
    sideCard?.state.by === null
      ? sideCardItem
      : sideDeck?.awaited && (
          <li className="col-span-2">
            <SideCardPlaceholder sideDeck={sideDeck} />
          </li>
        );

  if (!play.turn || reduced) {
    if (cards.length === 0 && !newCard) return null;
    return (
      <ol aria-label={t.play.cardsInPlay} className="grid grid-cols-2 gap-2">
        {cards.map((seen) => (
          <Fragment key={seen.card.id}>
            <li aria-current={seen.status === 'current' ? 'step' : undefined}>
              <NemesisCardTile
                seen={seen}
                onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
                onOpen={() => onOpenCard(seen.card.id)}
              />
            </li>
            {sideCardAfter(seen.card.id)}
          </Fragment>
        ))}
        {newCard}
        {lastSideCard}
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
              effect={
                <>
                  {pileEffectButtonFor(seen, play, { onDiscardTop, onReturnCard })}
                  <FillPileEffect seen={seen} pile={extraPile} onFill={onOpenFilling} />
                </>
              }
              onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
            />
          </li>
        ) : (
          <Fragment key={seen.card.id}>
            <li>
              <NemesisCardRow seen={seen} />
            </li>
            {sideCardAfter(seen.card.id)}
          </Fragment>
        ),
      )}
      {newCard}
      {lastSideCard}
    </ol>
  );
}
