import { battleStep, isSideCardPaid, sideCardLoss, type Battle } from '@domain/battle/Battle';
import type { CurrentSideCard } from '@domain/battle/SideDeck';
import type { Nemesis, SideDeckType } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { useFindNemesisCard } from './useFindNemesisCard';
import { useNemesisToken, type ShownNemesisToken } from './useNemesisToken';

/** What is shown of the side deck of a nemesis during its turn. */
export interface ShownSideDeck {
  type: SideDeckType;
  /** The side card to resolve now. */
  current: { state: CurrentSideCard; card: NemesisCard } | null;
  /** Tokens this side card costs the nemesis. */
  loss: number;
  /** The players removed them. */
  paid: boolean;
  /** The nemesis will draw a side card at the end of its turn. */
  awaited: boolean;
  /** The number of tokens that makes it do so. */
  from: number;
  token: ShownNemesisToken;
}

/** The side deck of the nemesis. Null when it has none in the app. */
export function useShownSideDeck(nemesis: Nemesis, battle: Battle): ShownSideDeck | null {
  const find = useFindNemesisCard();
  const token = useNemesisToken(nemesis, battle);
  const { sideDeck } = battle;
  if (!sideDeck || !token) return null;
  const state = sideDeck.current;
  const card = state && find(state.cardId);
  return {
    type: sideDeck.rule.type,
    current: state && card ? { state, card } : null,
    loss: sideCardLoss(battle),
    paid: isSideCardPaid(battle),
    awaited: battleStep(battle)?.next === 'last-side-card',
    from: sideDeck.rule.from,
    token,
  };
}
