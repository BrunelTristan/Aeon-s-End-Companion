/**
 * Gives an overlay (a bottom sheet) its own history entry, so the system back gesture or button
 * closes it instead of leaving the screen.
 */

/** Work waiting for a closed overlay's entry to be removed; null when nothing is being removed. */
let waiting: (() => void)[] | null = null;

/** True when the current history entry was added by an overlay, even one that is gone (reload). */
export function isOverlayEntry(): boolean {
  const state: unknown = window.history.state;
  return typeof state === 'object' && state !== null && 'overlay' in state;
}

/**
 * Runs a history change now, or once the entry of a closed overlay is removed: browsers go back
 * asynchronously, so an entry added in between would be the one removed.
 */
export function whenHistorySettled(change: () => void): void {
  if (waiting) waiting.push(change);
  else change();
}

/** Goes back in the history. Changes asked meanwhile wait until it is done. */
export function travelBack(steps: number): void {
  waiting = [];
  const settle = () => {
    const changes = waiting ?? [];
    waiting = null;
    // A change may start another removal; those after it then wait again.
    changes.forEach(whenHistorySettled);
  };
  window.addEventListener('popstate', settle, { once: true });
  window.history.go(-steps);
}

/** Adds the entry of an overlay. Call the returned function when the overlay is gone. */
export function openOverlayEntry(onBack: () => void): () => void {
  let open = true;
  let added = false;
  const onPopState = () => {
    if (!isOverlayEntry()) onBack();
  };

  whenHistorySettled(() => {
    if (!open) return;
    added = true;
    if (!isOverlayEntry()) {
      const state = window.history.state as object | null;
      window.history.pushState({ ...state, overlay: true }, '');
    }
    window.addEventListener('popstate', onPopState);
  });

  return () => {
    open = false;
    window.removeEventListener('popstate', onPopState);
    // After a back gesture, or if another page was opened, there is no entry left to remove.
    if (added && isOverlayEntry()) travelBack(1);
  };
}
