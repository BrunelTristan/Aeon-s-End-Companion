import { canPutOnDeck } from '@domain/battle/NemesisDeckMoves';
import { canDiscard, printedCard, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { IconButton } from '../IconButton';
import { DiscardIcon, PileTopIcon } from '../icons';
import { PLACE_LOOKS } from '../placeLooks';
import { PileCardItem } from './PileCardItem';
import { PileTitle } from './PileTitle';
import type { CardActions, DeckActions } from './tableProps';
import { useCardsInPlay } from './useCardsInPlay';

interface InPlaySectionProps
  extends Pick<DeckActions, 'onPutOnDeck'>, Pick<CardActions, 'onDiscardCard'> {
  play: NemesisPlay;
  /** The card shown in full. */
  openId: string | null;
  onToggle: (cardId: string) => void;
}

/**
 * Every nemesis card in play, with what the players' cards can do to it now. Nothing when there is
 * none. The attack of an empty deck is no card.
 */
export function InPlaySection({
  play,
  openId,
  onToggle,
  onPutOnDeck,
  onDiscardCard,
}: InPlaySectionProps) {
  const t = useMessages();
  const localize = useLocalize();
  const cards = useCardsInPlay(play).flatMap((seen) => {
    const tier = printedCard(play, seen.card.id)?.tier;
    return tier ? [{ ...seen, tier }] : [];
  });
  if (cards.length === 0) return null;

  return (
    <section
      aria-label={t.play.cardsInPlay}
      className="mt-2 border-t border-slate-800 wide:mt-0 wide:border-0"
    >
      <PileTitle count={cards.length}>{t.play.inPlay}</PileTitle>
      <ol>
        {cards.map(({ index, card, state, tier, justRevealed }) => {
          const name = localize(card.name);
          return (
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
                <>
                  {canPutOnDeck(play, index) && (
                    <IconButton
                      tooltip={t.play.putOnDeck}
                      label={format(t.play.cardAction, { action: t.play.putOnDeck, card: name })}
                      icon={<PileTopIcon />}
                      onClick={() => onPutOnDeck(index)}
                      className={PLACE_LOOKS.nemesis}
                    />
                  )}
                  {canDiscard(play, index) && (
                    <IconButton
                      tooltip={t.play.discardCard}
                      label={format(t.play.discardNamed, { name })}
                      icon={<DiscardIcon />}
                      onClick={() => onDiscardCard(index)}
                      className={PLACE_LOOKS.nemesis}
                    />
                  )}
                </>
              }
            />
          );
        })}
      </ol>
    </section>
  );
}
