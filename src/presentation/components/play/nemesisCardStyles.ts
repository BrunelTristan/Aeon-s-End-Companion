import type { CardInPlay } from '@domain/battle/NemesisPlay';

/** The colours printed on the cards: purple attacks, blue minions, yellow powers. Full class names, for Tailwind. */
export const NEMESIS_CARD_STYLES: Readonly<
  Record<CardInPlay['type'], { tile: string; current: string; accent: string; badge: string }>
> = {
  attack: {
    tile: 'border border-violet-800 bg-violet-950',
    current: 'border-2 border-violet-400 bg-violet-950',
    accent: 'text-violet-300',
    badge: 'rounded-full bg-violet-300 text-slate-950',
  },
  minion: {
    tile: 'border border-blue-800 bg-blue-950',
    current: 'border-2 border-sky-400 bg-blue-950',
    accent: 'text-sky-300',
    badge: 'rounded-full bg-sky-300 text-slate-950',
  },
  power: {
    tile: 'border border-amber-800 bg-amber-950',
    current: 'border-2 border-amber-400 bg-amber-950',
    accent: 'text-amber-300',
    badge: 'rounded-lg bg-amber-300 text-slate-950',
  },
};

/** A power without any token left is filled with its colour: it must be resolved now. */
export const TRIGGERED = 'border-2 border-amber-400 bg-amber-400 text-amber-950';
export const TRIGGERED_BADGE = 'rounded-lg bg-amber-950 text-amber-400';

/** A card already resolved this turn. */
export const RESOLVED = 'border border-slate-700 bg-slate-900';
