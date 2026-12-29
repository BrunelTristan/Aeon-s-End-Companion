import { canPutOnDeck } from '@domain/battle/NemesisDeckMoves';
import { printedCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { IconButton } from '../IconButton';
import { PileTopIcon } from '../icons';
import { PileCardItem } from './PileCardItem';
import { PileTitle } from './PileTitle';
import type { DeckActions } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';

interface InPlaySectionProps extends Pick<DeckActions, 'onPutOnDeck'> {
  play: NemesisPlay;
  /** The card shown in full. */
  openId: string | null;
  onToggle: (cardId: string) => void;
}

/** The nemesis cards in play that can go back on the deck. Nothing when there is none. */
export function InPlaySection({ play, openId, onToggle, onPutOnDeck }: InPlaySectionProps) {
  const t = useMessages();
  const localize = useLocalize();
  const cards = useCardsInPlay(play).filter(({ index }) => canPutOnDeck(play, index));
  if (cards.length === 0) return null;

  return (
    <section
      aria-label={t.play.cardsInPlay}
      className="mt-2 border-t border-slate-800 wide:mt-0 wide:border-0"
    >
      <PileTitle count={cards.length}>{t.play.inPlay}</PileTitle>
      <ol>
        {cards.map(({ index, card, state, justRevealed }) => {
          const tier = printedCard(play, card.id)?.tier;
          return (
            tier && (
              <PileCardItem
                key={card.id}
                card={card}
                state={state}
                tier={tier}
                place=""
                isEnd={false}
                counted
                justRevealed={justRevealed}
                open={openId === card.id}
                onToggle={() => onToggle(card.id)}
                actions={
                  <IconButton
                    tooltip={t.play.putOnDeck}
                    label={format(t.play.cardAction, {
                      action: t.play.putOnDeck,
                      card: localize(card.name),
                    })}
                    icon={<PileTopIcon />}
                    onClick={() => onPutOnDeck(index)}
                  />
                }
              />
            )
          );
        })}
      </ol>
    </section>
  );
}
