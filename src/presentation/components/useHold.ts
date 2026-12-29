import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';

const HOLD_MS = 450;

/**
 * A touch screen has no hover: holding a button shows its tooltip, without doing the action. Give
 * `handlers` to the button, and `held` to its Tooltip.
 */
export function useHold(onClick: () => void) {
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The release of a held button must not count as a click. */
  const skipClick = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const release = () => {
    clearTimeout(timer.current);
    setHeld(false);
  };
  const handlers = {
    onClick: () => {
      if (skipClick.current) skipClick.current = false;
      else onClick();
    },
    onPointerDown: ({ pointerType }: PointerEvent) => {
      skipClick.current = false;
      if (pointerType === 'mouse') return;
      timer.current = setTimeout(() => {
        skipClick.current = true;
        setHeld(true);
      }, HOLD_MS);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: release,
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
  };
  return { held, handlers };
}
