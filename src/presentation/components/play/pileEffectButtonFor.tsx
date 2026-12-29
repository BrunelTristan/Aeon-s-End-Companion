import type { NemesisPlay } from '@domain/battle/NemesisPlay';
import { PileEffectButton } from './PileEffectButton';
import type { PileActions } from './tableProps';
import type { SeenCard } from './useCardsInPlay';

/** The button of a card whose effect on the nemesis deck or discard pile applies now. */
export const pileEffectButtonFor = (
  { card: { pileEffect }, state, active, triggered }: SeenCard,
  play: NemesisPlay,
  actions: PileActions,
) =>
  pileEffect && active && (state.type !== 'power' || triggered) ? (
    <PileEffectButton effect={pileEffect} play={play} {...actions} />
  ) : null;
