import { useState } from 'react';
import type { NemesisPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from '../Sheet';
import { DiscardPileSection } from './DiscardPileSection';
import { InPlaySection } from './InPlaySection';
import { NemesisDeckSection } from './NemesisDeckSection';
import type { CardActions, DeckActions, PileActions } from './tableProps';

interface NemesisPileSheetProps
  extends DeckActions, PileActions, Pick<CardActions, 'onDiscardCard'> {
  play: NemesisPlay;
  onClose: () => void;
}

/** Every nemesis card: the deck, the cards in play that can go back on it or be discarded, then the discard pile. */
export function NemesisPileSheet({
  play,
  onShowCard,
  onMoveCard,
  onPutOnDeck,
  onDiscardCard,
  onDiscardTop,
  onReturnCard,
  onClose,
}: NemesisPileSheetProps) {
  const t = useMessages();
  const [openId, setOpenId] = useState<string | null>(null);
  const opening = {
    play,
    openId,
    onToggle: (cardId: string) => setOpenId(openId === cardId ? null : cardId),
  };
  /** A card that goes to another pile is on one line there. */
  const closing =
    <Args extends unknown[]>(action: (...args: Args) => void) =>
    (...args: Args) => {
      setOpenId(null);
      action(...args);
    };

  return (
    <Sheet title={t.play.nemesisCards} onClose={onClose} large>
      <div className="wide:grid wide:grid-cols-2 wide:gap-7">
        <NemesisDeckSection
          {...opening}
          onShowCard={onShowCard}
          onMoveCard={onMoveCard}
          onDiscardTop={closing(onDiscardTop)}
        />
        <InPlaySection
          {...opening}
          onPutOnDeck={closing(onPutOnDeck)}
          onDiscardCard={closing(onDiscardCard)}
        />
      </div>
      <DiscardPileSection {...opening} onReturnCard={closing(onReturnCard)} />
    </Sheet>
  );
}
