/** The pile that the nemesis adds to the market, in the colours of the nemesis. Full class names, for Tailwind. */
export const EXTRA_PILE_LOOK = 'border-rose-700 bg-[#3b0a22] text-rose-100';

/** The nine piles are on one line on a computer; the extra pile comes after them, or under them elsewhere. */
export const marketColumns = (hasExtraPile: boolean): string =>
  hasExtraPile
    ? 'grid-cols-3 min-[1100px]:wide:grid-cols-10'
    : 'grid-cols-3 min-[1100px]:wide:grid-cols-9';
