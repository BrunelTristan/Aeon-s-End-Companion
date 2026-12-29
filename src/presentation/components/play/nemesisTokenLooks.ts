import type { NemesisTokenSymbol } from '@domain/catalog/Nemesis';

export type NemesisTokenLook = NemesisTokenSymbol | 'nemesisToken';

/** The colours of each nemesis token, the generic one included. Full class names, for Tailwind. */
export const NEMESIS_TOKEN_LOOKS: Readonly<Record<NemesisTokenLook, string>> = {
  nemesisToken: 'rounded-xl border-pink-700 bg-pink-950',
  fury: 'rounded-xl border-orange-700 bg-orange-900',
  husk: 'rounded-xl border-green-700 bg-green-950',
};
