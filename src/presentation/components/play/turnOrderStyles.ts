/** The colours of the player number tokens and turn order cards, by seat. Full class names, for Tailwind. */
const PLAYER_STYLES = [
  'bg-player-1 text-slate-950',
  'bg-player-2 text-slate-950',
  'bg-player-3 text-slate-950',
  'bg-player-4 text-white',
] as const;

export const playerStyle = (seat: number): string => PLAYER_STYLES[seat] ?? WILD_STYLE;

export const NEMESIS_STYLE = 'bg-rose-800 text-white';

/** Silver, like the numbers printed on the real cards. */
export const WILD_STYLE = 'bg-silver text-slate-950';
