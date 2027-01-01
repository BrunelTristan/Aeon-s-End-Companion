import type { Battle } from '@domain/battle/Battle';
import { tokenLife } from '@domain/battle/NemesisPlay';
import type { Nemesis, NemesisTokenLimits } from '@domain/catalog/Nemesis';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import type { NemesisTokenLook } from './nemesisTokenLooks';

export interface ShownNemesisToken {
  name: string;
  look: NemesisTokenLook;
  count: number;
  limits: NemesisTokenLimits;
  /** The life of each one, while a card in play gives them some. */
  life: number | null;
  /** All of it in words, for a screen reader. */
  label: string;
}

/** The token of the nemesis, with its own name or the generic one. Null if it collects none, or without a game. */
export function useNemesisToken(
  nemesis: Nemesis | undefined,
  battle: Battle | null,
): ShownNemesisToken | null {
  const t = useMessages();
  const localize = useLocalize();
  const { token } = nemesis ?? {};
  if (!token || !battle || battle.nemesisTokens === null) return null;
  const { nemesisTokens, nemesisTokenLimits, nemesisCards } = battle;
  const name = token.name ? localize(token.name) : t.play.nemesisTokens;
  const life = nemesisCards && tokenLife(nemesisCards);
  return {
    name,
    look: token.symbol ?? 'nemesisToken',
    count: nemesisTokens,
    limits: nemesisTokenLimits,
    life,
    label:
      life === null
        ? format(t.play.nemesisTokenCount, { name, n: nemesisTokens })
        : format(t.play.nemesisTokenCountLife, { name, n: nemesisTokens, life }),
  };
}
