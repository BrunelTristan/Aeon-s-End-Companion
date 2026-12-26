/** Where a half of a counter's tile is, and the size of its symbol. Full class names, for Tailwind. */
export const HALF_LAYOUT =
  'absolute inset-y-0 flex items-center px-2 text-2xl font-bold -outline-offset-2 wide:px-3.5 wide:text-3xl';

/** At a limit only the symbol fades: both halves of the tile must keep the same look. */
export const HALF = `${HALF_LAYOUT} w-1/2 from-slate-950/72 to-transparent to-85% text-white aria-disabled:cursor-default aria-disabled:text-white/30 aria-disabled:text-shadow-none text-shadow-[0_0_5px_#000]`;
