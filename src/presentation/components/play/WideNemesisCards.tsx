import { awaitsNewCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { NemesisCardPanel } from './NemesisCardPanel';
import { NewCardPlaceholder } from './NewCardPlaceholder';
import type { CardActions } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';

interface WideNemesisCardsProps extends CardActions {
  play: NemesisPlay;
}

/** The nemesis cards on a wide screen: always in full, the one to resolve with a bright border. */
export function WideNemesisCards({ play, onChangeCard, onDiscardCard }: WideNemesisCardsProps) {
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
            onChange={(counter, change) => onChangeCard(seen.index, counter, change)}
            onDiscard={
              !play.turn && seen.state.type === 'power'
                ? () => onDiscardCard(seen.index)
                : undefined
            }
          />
        </li>
      ))}
      {awaiting && (
        <li className="self-stretch">
          <NewCardPlaceholder />
        </li>
      )}
    </ol>
  );
}
