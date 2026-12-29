import type { HiddenCard } from '@domain/battle/NemesisPlay';
import type { PileEntry } from './collapsePile';

/** A card of the nemesis deck, with what the players can do with it. */
export interface DeckLine {
  /** 0 is the next card. */
  readonly index: number;
  readonly state: HiddenCard;
  readonly canShow: boolean;
  readonly canMoveUp: boolean;
  readonly canMoveDown: boolean;
}

/** No card effect looks further into the deck. */
const LOOKED_AT = 2;

/**
 * The lines of the nemesis deck: its next cards, then the last one. The next cards that the players
 * have already seen are all shown, and can change places.
 *
 * @param deck next card first
 */
export function visibleDeck(deck: readonly HiddenCard[]): PileEntry<DeckLine>[] {
  const firstUnseen = deck.findIndex(({ seen }) => !seen);
  const known = firstUnseen < 0 ? deck.length : firstUnseen;
  const shown = Math.max(LOOKED_AT, known);
  const last = deck.length - 1;
  const hidden = last - shown;
  return deck.flatMap((state, index): PileEntry<DeckLine>[] => {
    if (index >= shown && index < last) return index === shown ? [{ hidden }] : [];
    return [
      {
        card: {
          index,
          state,
          canShow: !state.seen && index < LOOKED_AT,
          canMoveUp: index > 0 && index < known,
          canMoveDown: index + 1 < known,
        },
      },
    ];
  });
}
