import type { Battle } from '@domain/battle/Battle';
import type { SidePile } from '@domain/battle/SidePile';
import { usePreferencesStore } from '@presentation/state/preferencesStore';

/** The side pile of the nemesis. Null when it has none, or when the players use their own cards for the mages. */
export function useShownSidePile({ sidePile }: Battle): SidePile | null {
  const shown = usePreferencesStore(({ mageCards }) => mageCards);
  return shown ? sidePile : null;
}
