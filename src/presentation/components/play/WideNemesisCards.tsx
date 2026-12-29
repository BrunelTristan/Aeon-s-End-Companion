import { awaitsNewCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { NemesisCardPanel } from './NemesisCardPanel';
import { NewCardPlaceholder } from './NewCardPlaceholder';
import { pileEffectButtonFor } from './pileEffectButtonFor';
import type { CardActions, PileActions } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';

interface WideNemesisCardsProps extends CardActions, PileActions {
  play: NemesisPlay;
}

/** The nemesis cards on a wide screen: always in full, the one to resolve with a bright border. */
export function WideNemesisCards({
  play,
  onChangeCard,
  onDiscardCard,
  onDiscardTop,
  onReturnCard,
}: WideNemesisCardsProps) {
  const t = useMessages();
  const cards = useCardsInPlay(play);
  const awaiting = awaitsNewCard(play);
  if (cards.length === 0 && !awaiting) return null;

  return (
    <ol
      aria-label={t.play.cardsInPlay}
      className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] items-start gap-3"
    >
      {cards.map((seen) => (
        <li key={seen.card.id} aria-current={seen.status === 'current' ? 'step' : undefined}>
          <NemesisCardPanel
            seen={seen}
            tokenRemoved={
              seen.status === 'current' && seen.state.type === 'power' && !play.turn?.revealed
            }
            tokensEditable
            effect={pileEffectButtonFor(seen, play, { onDiscardTop, onReturnCard })}
            onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
            onDiscard={!play.turn && seen.discardable ? () => onDiscardCard(seen.index) : undefined}
          />
        </li>
      ))}
      {awaiting && (
        <li className="self-stretch">
          <NewCardPlaceholder play={play} />
        </li>
      )}
    </ol>
  );
}
