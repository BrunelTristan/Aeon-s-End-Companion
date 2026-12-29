import { Fragment } from 'react';
import { awaitsNewCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { NemesisCardPanel } from './NemesisCardPanel';
import { NewCardPlaceholder } from './NewCardPlaceholder';
import { pileEffectButtonFor } from './pileEffectButtonFor';
import { SideCardPanel } from './SideCardPanel';
import { SideCardPlaceholder } from './SideCardPlaceholder';
import type { CardActions, PileActions, TableProps } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';
import type { ShownSideDeck } from './useShownSideDeck';

interface WideNemesisCardsProps
  extends CardActions, PileActions, Pick<TableProps, 'onLoseSideCardTokens'> {
  play: NemesisPlay;
  /** Null for a nemesis without a side deck. */
  sideDeck: ShownSideDeck | null;
}

/** The nemesis cards on a wide screen: always in full, the one to resolve with a bright border. */
export function WideNemesisCards({
  play,
  sideDeck,
  onLoseSideCardTokens,
  onChangeCard,
  onDiscardCard,
  onDiscardTop,
  onReturnCard,
}: WideNemesisCardsProps) {
  const t = useMessages();
  const sideCard = sideDeck?.current ?? null;
  const cards = useCardsInPlay(play, sideCard?.state);
  const awaiting = awaitsNewCard(play);
  if (cards.length === 0 && !awaiting) return null;

  const sideCardItem = sideCard && sideDeck && (
    <li aria-current="step">
      <SideCardPanel sideCard={sideCard} sideDeck={sideDeck} onLoseTokens={onLoseSideCardTokens} />
    </li>
  );

  return (
    <ol
      aria-label={t.play.cardsInPlay}
      className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] items-start gap-3"
    >
      {cards.map((seen) => (
        <Fragment key={seen.card.id}>
          <li aria-current={seen.status === 'current' ? 'step' : undefined}>
            <NemesisCardPanel
              seen={seen}
              tokenRemoved={
                seen.status === 'current' && seen.state.type === 'power' && !play.turn?.revealed
              }
              tokensEditable
              effect={pileEffectButtonFor(seen, play, { onDiscardTop, onReturnCard })}
              onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
              onDiscard={
                !play.turn && seen.discardable ? () => onDiscardCard(seen.index) : undefined
              }
            />
          </li>
          {sideCard?.state.by === seen.card.id && sideCardItem}
        </Fragment>
      ))}
      {awaiting && (
        <li className="self-stretch">
          <NewCardPlaceholder play={play} />
        </li>
      )}
      {sideCard?.state.by === null && sideCardItem}
      {sideDeck?.awaited && (
        <li className="self-stretch">
          <SideCardPlaceholder sideDeck={sideDeck} />
        </li>
      )}
    </ol>
  );
}
