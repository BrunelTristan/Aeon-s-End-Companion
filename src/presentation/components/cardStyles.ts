import type { CardType } from '@domain/catalog/SupplyCard';

/** Colour coding of the game: purple gems, blue relics, yellow spells. Full class names, for Tailwind. */
export const CARD_STYLES: Readonly<
  Record<CardType, { tile: string; accent: string; badge: string; panel: string }>
> = {
  gem: {
    tile: 'border-violet-800 bg-violet-950/70',
    accent: 'text-violet-300',
    badge: 'bg-violet-300 text-slate-950',
    panel: 'border-violet-800 bg-violet-950/50 text-violet-50',
  },
  relic: {
    tile: 'border-blue-800 bg-blue-950/70',
    accent: 'text-sky-300',
    badge: 'bg-sky-300 text-slate-950',
    panel: 'border-blue-800 bg-blue-950/50 text-blue-50',
  },
  spell: {
    tile: 'border-amber-800 bg-amber-950/70',
    accent: 'text-amber-300',
    badge: 'bg-amber-300 text-slate-950',
    panel: 'border-amber-800 bg-amber-950/50 text-amber-50',
  },
};
