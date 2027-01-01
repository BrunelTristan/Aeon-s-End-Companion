import type { NemesisPlay } from '@domain/battle/NemesisPlay';
import { appliesNow } from './appliesNow';
import { PileEffectButton } from './PileEffectButton';
import type { PileActions } from './tableProps';
import type { SeenCard } from './useCardsInPlay';

/** The button of a card whose effect on the nemesis deck or discard pile applies now. */
export const pileEffectButtonFor = (seen: SeenCard, play: NemesisPlay, actions: PileActions) =>
  seen.card.pileEffect && appliesNow(seen) ? (
    <PileEffectButton effect={seen.card.pileEffect} play={play} {...actions} />
  ) : null;
