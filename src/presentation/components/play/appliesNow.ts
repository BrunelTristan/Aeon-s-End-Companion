import type { SeenCard } from './useCardsInPlay';

/** The players apply the text of this nemesis card now. A power waits for its last token. */
export const appliesNow = ({ state, active, triggered }: SeenCard): boolean =>
  active && (state.type !== 'power' || triggered);
