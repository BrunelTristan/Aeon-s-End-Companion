import { withoutNemesisCards, type Battle } from '@domain/battle/Battle';
import { useGameStore } from '@presentation/state/gameStore';
import { usePreferencesStore } from '@presentation/state/preferencesStore';

/** The game in progress as the table shows it: without nemesis cards when the players use their own. */
export function useShownBattle(): Battle | null {
  const battle = useGameStore((state) => state.battle);
  const shown = usePreferencesStore(({ nemesisCards }) => nemesisCards);
  return battle && !shown ? withoutNemesisCards(battle) : battle;
}
