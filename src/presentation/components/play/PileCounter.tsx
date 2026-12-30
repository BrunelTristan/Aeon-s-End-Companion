import { useLocalize } from '@presentation/state/useLocalize';
import { SplitCounter } from './SplitCounter';
import type { CountedPile } from './tableProps';

interface PileCounterProps {
  pile: CountedPile;
  onChange: (change: number) => void;
}

/** Takes cards from a market pile that no mage gains, as when the nemesis destroys them, or puts them back. */
export function PileCounter({ pile: { card, count, max }, onChange }: PileCounterProps) {
  return (
    <SplitCounter
      name={useLocalize()(card.name)}
      counter="pileCards"
      value={count}
      max={max}
      showMax
      onChange={onChange}
      className="text-[22px]"
    />
  );
}
