import type { Nemesis } from '@domain/catalog/Nemesis';
import { useLocalize } from '@presentation/state/useLocalize';
import { ChevronDownIcon } from './icons';

interface NemesisNameButtonProps {
  nemesis: Nemesis;
  onOpen: () => void;
}

/** The name of the nemesis, which opens its board. The tap area fills the nearest `relative` parent. */
export function NemesisNameButton({ nemesis, onOpen }: NemesisNameButtonProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="flex max-w-full items-center gap-0.5 text-left after:absolute after:inset-0"
    >
      <span className="min-w-0 wrap-break-word">{useLocalize()(nemesis.name)}</span>
      <ChevronDownIcon className="size-4 shrink-0 -rotate-90 text-rose-300 wide:size-5" />
    </button>
  );
}
