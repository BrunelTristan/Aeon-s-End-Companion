import type { Battle } from '@domain/battle/Battle';
import type { Nemesis } from '@domain/catalog/Nemesis';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import type { NemesisTokenLook } from './nemesisTokenLooks';

export interface ShownNemesisToken {
  name: string;
  look: NemesisTokenLook;
  count: number;
}

/** The token of the nemesis, with its own name or the generic one. Null if it collects none. */
export function useNemesisToken(
  { token }: Nemesis,
  { nemesisTokens }: Battle,
): ShownNemesisToken | null {
  const t = useMessages();
  const localize = useLocalize();
  if (!token || nemesisTokens === null) return null;
  return {
    name: token.name ? localize(token.name) : t.play.nemesisTokens,
    look: token.symbol ?? 'nemesisToken',
    count: nemesisTokens,
  };
}
