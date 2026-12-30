import { useRef, useState } from 'react';

/** The breach of a mage whose actions are shown. An action goes back to the breaches. */
export function useSelectedBreach() {
  const [selected, setSelected] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  return {
    list,
    selected,
    toggle: (index: number) => setSelected(selected === index ? null : index),
    act: (index: number, action: () => void) => {
      action();
      setSelected(null);
      // The button used may disappear: the keyboard goes on from the breach itself.
      list.current
        ?.querySelector<HTMLElement>(`[data-breach="${index}"]`)
        ?.focus({ preventScroll: true });
    },
  };
}
