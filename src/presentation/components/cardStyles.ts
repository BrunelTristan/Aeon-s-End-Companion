import type { PlayerCardType } from '@domain/catalog/PlayerCard';

/** Colour coding of the game: purple gems, blue relics, yellow spells, and teal for what the nemesis gives. Full class names, for Tailwind. */
export const CARD_STYLES: Readonly<
  Record<
    PlayerCardType,
    {
      tile: string;
      /** The tile of the open card: brighter, like the current card of the nemesis. */
      current: string;
      accent: string;
      badge: string;
      panel: string;
      divider: string;
      /** A card opened over the table: a bright border, and nothing visible through it. */
      border: string;
      open: string;
    }
  >
> = {
  gem: {
    tile: 'border-violet-800 bg-violet-950/70',
    current: 'border-violet-400 bg-violet-950/70 ring-1 ring-violet-400',
    accent: 'text-violet-300',
    badge: 'bg-violet-300 text-slate-950',
    panel: 'border-violet-800 bg-violet-950/50 text-violet-50',
    divider: 'border-violet-800',
    border: 'border-violet-400',
    open: 'bg-violet-950/70',
  },
  relic: {
    tile: 'border-blue-800 bg-blue-950/70',
    current: 'border-sky-400 bg-blue-950/70 ring-1 ring-sky-400',
    accent: 'text-sky-300',
    badge: 'bg-sky-300 text-slate-950',
    panel: 'border-blue-800 bg-blue-950/50 text-blue-50',
    divider: 'border-blue-800',
    border: 'border-sky-400',
    open: 'bg-blue-950/70',
  },
  spell: {
    tile: 'border-amber-800 bg-amber-950/70',
    current: 'border-amber-400 bg-amber-950/70 ring-1 ring-amber-400',
    accent: 'text-amber-300',
    badge: 'bg-amber-300 text-slate-950',
    panel: 'border-amber-800 bg-amber-950/50 text-amber-50',
    divider: 'border-amber-800',
    border: 'border-amber-400',
    open: 'bg-amber-950/70',
  },
  corruption: {
    tile: 'border-teal-600 bg-teal-950/70',
    current: 'border-teal-400 bg-teal-950/70 ring-1 ring-teal-400',
    accent: 'text-teal-300',
    badge: 'bg-teal-300 text-slate-950',
    panel: 'border-teal-700 bg-teal-950/50 text-teal-50',
    divider: 'border-teal-700',
    border: 'border-teal-400',
    open: 'bg-teal-950/70',
  },
};
