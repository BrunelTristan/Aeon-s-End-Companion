/** The places whose cards have icon buttons. */
export type CardPlace = 'turnOrder' | 'mages' | 'nemesis' | 'corruptions';

/** Those that every game can have, whatever the nemesis: the ones that Help explains. */
export type SharedPlace = Exclude<CardPlace, 'corruptions'>;

/** Icon buttons take the colour of the place of their card. Full class names, for Tailwind. */
export const PLACE_LOOKS: Readonly<Record<CardPlace, string>> = {
  turnOrder: 'border-slate-600 text-slate-200',
  mages: 'border-violet-600 text-slate-200',
  nemesis: 'border-rose-700 text-slate-200',
  corruptions: 'border-teal-600 bg-teal-950 text-teal-200',
};

/**
 * The colour of each place, as in PLACE_LOOKS. For Help, where one border
 * has several of them: grey is lighter there, to stand out beside the others.
 */
export const PLACE_COLORS: Readonly<Record<SharedPlace, string>> = {
  turnOrder: 'var(--color-slate-500)',
  mages: 'var(--color-violet-600)',
  nemesis: 'var(--color-rose-700)',
};
