import { useRef, useState } from 'react';
import type { BreachAction } from '@domain/battle/Breach';
import type { BreachActions } from './tableProps';

/** The breach of a mage whose actions are shown. An action goes back to the breaches. */
export function useSelectedBreach(seat: number, onChangeBreach: BreachActions['onChangeBreach']) {
  const [selected, setSelected] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  return {
    list,
    selected,
    toggle: (index: number) => setSelected(selected === index ? null : index),
    act: (index: number, action: BreachAction) => {
      onChangeBreach(seat, index, action);
      setSelected(null);
      // The button used may disappear: the keyboard goes on from the breach itself.
      list.current
        ?.querySelector<HTMLElement>(`[data-breach="${index}"]`)
        ?.focus({ preventScroll: true });
    },
  };
}
