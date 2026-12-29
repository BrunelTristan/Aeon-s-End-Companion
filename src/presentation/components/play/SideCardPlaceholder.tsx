import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { NemesisTokenIcon } from '../icons';
import type { ShownSideDeck } from './useShownSideDeck';

/** Keeps the place of the side card at the end of the nemesis turn, so that nobody forgets it. */
export function SideCardPlaceholder({
  sideDeck: { type, from, token },
}: {
  sideDeck: ShownSideDeck;
}) {
  const t = useMessages();
  return (
    <div className="flex h-full min-h-16 items-center justify-center gap-3 rounded-xl border-2 border-dashed border-orange-600 bg-orange-950 px-3 py-2">
      <span className="flex text-4xl">
        <NemesisTokenIcon look={token.look} />
      </span>
      <div>
        <p className="text-[15px] leading-tight font-bold text-orange-100">
          {t.sideDeck[type].card}
        </p>
        <p className="text-[13px] text-orange-200">
          {format(t.play.sideCardFrom, { n: from, token: token.name })}
        </p>
      </div>
    </div>
  );
}
