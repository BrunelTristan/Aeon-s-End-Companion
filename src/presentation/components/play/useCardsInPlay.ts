import { useMemo } from 'react';
import {
  activeCard,
  currentCard,
  EMPTY_DECK_ATTACK,
  isBroughtBack,
  isSpent,
  type CardInPlay,
  type NemesisPlay,
} from '@domain/battle/NemesisPlay';
import type { CurrentSideCard } from '@domain/battle/SideDeck';
import { isDiscardable, type NemesisCard } from '@domain/catalog/NemesisCard';
import { useMessages } from '@presentation/i18n/useMessages';
import { useCatalog } from '@presentation/state/appDataStore';

/** What is shown of a nemesis card. */
type CardFace = Pick<NemesisCard, 'id' | 'name' | 'text' | 'shield' | 'power' | 'pileEffect'>;

/** A nemesis card in play, with its name and text. */
export interface SeenCard {
  /** Its place in play: what the use cases take. */
  index: number;
  card: CardFace;
  state: CardInPlay;
  /**
   * `current` is the card the nemesis turn has reached; `resolved` only lasts for the nemesis turn.
   * A minion or a power brought back stays `waiting`: the turn skips it. The players resolve the
   * side card that a `drawing` card has drawn, not the card itself.
   */
  status: 'waiting' | 'current' | 'drawing' | 'resolved';
  /** To resolve now. A minion that has just been revealed is `current` but has no effect yet. */
  active: boolean;
  /** Back from the discard pile during this nemesis turn. */
  broughtBack: boolean;
  /** It has just come into play: its "Immediately" effect applies. */
  justRevealed: boolean;
  /** A power without any token left: to resolve now. */
  triggered: boolean;
  /** A minion without life, which leaves play at the next step. */
  dead: boolean;
  /** A power that the players can get rid of, outside the nemesis turn. */
  discardable: boolean;
}

/** The nemesis cards in play, oldest first. While a side card is resolved, none of them is current. */
export function useCardsInPlay(
  play: NemesisPlay | null,
  sideCard: CurrentSideCard | null = null,
): SeenCard[] {
  const { nemesisCards } = useCatalog();
  const t = useMessages();
  const byId = useMemo(() => {
    // Not in the catalogue. The messages are already in the chosen language.
    const emptyDeck: CardFace = {
      id: EMPTY_DECK_ATTACK.cardId,
      name: { en: t.play.emptyDeck },
      text: { en: t.play.emptyDeckText },
    };
    return new Map<string, CardFace>([emptyDeck, ...nemesisCards].map((card) => [card.id, card]));
  }, [nemesisCards, t]);
  if (!play) return [];
  const current = currentCard(play);
  const active = sideCard ? null : activeCard(play);
  // The side card at the end of the turn comes once every card is resolved.
  const currentStatus = !sideCard ? 'current' : sideCard.by === null ? 'resolved' : 'drawing';
  const reached = play.turn?.current ?? 0;
  return play.inPlay.flatMap((state, index): SeenCard[] => {
    const card = byId.get(state.cardId);
    if (!card) return [];
    const spent = isSpent(state);
    const broughtBack = isBroughtBack(play, index);
    return [
      {
        index,
        card,
        state,
        status:
          index === current
            ? currentStatus
            : index < reached && !(broughtBack && state.type !== 'attack')
              ? 'resolved'
              : 'waiting',
        active: index === active,
        broughtBack,
        justRevealed: broughtBack || (index === current && play.turn?.revealed === true),
        triggered: spent && state.type === 'power' && sideCard?.by !== card.id,
        dead: spent && state.type === 'minion',
        discardable: isDiscardable({ type: state.type, text: card.text }),
      },
    ];
  });
}
