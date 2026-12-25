import type { CardCounter } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from '../Sheet';
import { NemesisCardPanel } from './NemesisCardPanel';
import type { SeenCard } from './useCardsInPlay';

interface NemesisCardSheetProps {
  seen: SeenCard;
  onChange: (counter: CardCounter, change: number) => void;
  onDiscard: () => void;
  onClose: () => void;
}

/** A nemesis card in play, opened from its tile on a phone. */
export function NemesisCardSheet({ seen, onChange, onDiscard, onClose }: NemesisCardSheetProps) {
  const t = useMessages();
  return (
    <Sheet title={t.play.nemesisCard} onClose={onClose}>
      <NemesisCardPanel
        seen={seen}
        tokenRemoved={false}
        onChange={onChange}
        onDiscard={
          seen.state.type === 'power'
            ? () => {
                onDiscard();
                onClose();
              }
            : undefined
        }
      />
    </Sheet>
  );
}
