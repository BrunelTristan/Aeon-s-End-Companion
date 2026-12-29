import type { Mage } from '@domain/catalog/Mage';
import { useLocalize } from '@presentation/state/useLocalize';
import { ChevronDownIcon } from '../icons';

interface PowerButtonProps {
  mage: Mage;
  onOpen: () => void;
  /** Size of the button and of its text. */
  className: string;
}

/** The name of a mage's power, which opens its text. */
export function PowerButton({ mage, onOpen, className }: PowerButtonProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className={`relative flex min-h-11 min-w-0 items-center gap-0.5 text-left leading-tight font-semibold ${className}`}
    >
      <span className="min-w-0 wrap-break-word">{useLocalize()(mage.abilityName)}</span>
      <ChevronDownIcon className="size-4 shrink-0 -rotate-90 text-violet-300" />
    </button>
  );
}
