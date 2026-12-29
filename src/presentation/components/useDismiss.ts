import { useEffect, useRef, type RefObject } from 'react';
import { openOverlayEntry } from '@presentation/navigation/overlayHistory';

/**
 * Closes what is open over the table with Escape, the back button, or a tap outside of `area`.
 * The table stays usable meanwhile, unlike behind a Sheet.
 */
export function useDismiss(
  area: RefObject<HTMLElement | null>,
  open: boolean,
  onDismiss: () => void,
): void {
  const dismiss = useRef(onDismiss);

  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = ({ target }: PointerEvent) => {
      if (target instanceof Node && !area.current?.contains(target)) dismiss.current();
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') dismiss.current();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    const removeEntry = openOverlayEntry(() => dismiss.current());
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      removeEntry();
    };
  }, [area, open]);
}
