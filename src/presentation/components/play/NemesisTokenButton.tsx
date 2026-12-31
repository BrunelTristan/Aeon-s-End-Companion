import { NemesisTokenIcon } from '../icons';
import { NEMESIS_TOKEN_LOOKS } from './nemesisTokenLooks';
import { TokenLifeBadge } from './TokenLifeBadge';
import type { ShownNemesisToken } from './useNemesisToken';

interface NemesisTokenButtonProps {
  token: ShownNemesisToken;
  /** Its − and + are shown. */
  open: boolean;
  onToggle: () => void;
}

/** How many tokens the nemesis has, on a phone. A tap shows or hides what changes them. */
export function NemesisTokenButton({
  token: { look, count, life, label },
  open,
  onToggle,
}: NemesisTokenButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={label}
      onClick={onToggle}
      className={`relative flex h-13 min-w-13.5 shrink-0 items-center justify-center gap-1 border px-1.5 text-[22px] font-bold text-white ${NEMESIS_TOKEN_LOOKS[look]} ${open ? 'ring-2 ring-rose-200' : ''}`}
    >
      <NemesisTokenIcon look={look} />
      {count}
      {life !== null && <TokenLifeBadge life={life} className="-top-2 -right-1.5" />}
    </button>
  );
}
