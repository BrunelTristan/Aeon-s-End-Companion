import type { ComponentProps } from 'react';
import { NEMESIS_TOKEN_LOOKS } from './nemesisTokenLooks';
import { SplitCounter } from './SplitCounter';

/** The colours of what is counted. Full class names, for Tailwind. */
const LOOKS = {
  nemesis: 'rounded-xl border-rose-800 bg-[#3a0d2c]',
  mage: 'rounded-xl border-slate-600 bg-slate-800',
  minion: 'rounded-lg border-blue-700 bg-blue-900',
  shield: 'rounded-lg border-slate-500 bg-slate-700',
  power: 'rounded-lg border-amber-700 bg-amber-900',
  /** On the bright card of a power without any token left. */
  triggered: 'rounded-lg border-amber-950 bg-amber-950',
  ...NEMESIS_TOKEN_LOOKS,
} as const;

interface CounterBoxProps extends Omit<ComponentProps<typeof SplitCounter>, 'className'> {
  look: keyof typeof LOOKS;
  /** Size of the box. */
  className: string;
  /** Size of the number, as a class. */
  numberSize: string;
}

/** A number in a box of its own: a tap on the left half removes 1, on the right half adds 1. */
export function CounterBox({ look, className, numberSize, ...counter }: CounterBoxProps) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden border ${LOOKS[look]} ${className}`}
    >
      <SplitCounter {...counter} className={numberSize} />
    </div>
  );
}
