import { useSyncExternalStore } from 'react';
import { isOverlayEntry, whenHistorySettled } from './overlayHistory';

/** The screens that have an address. Hash routing keeps the static build working on any host. */
export type Route = 'prepare' | 'game' | 'settings';

const HASHES: Readonly<Record<Route, string>> = {
  prepare: '#/',
  game: '#/game',
  settings: '#/settings',
};

const NAVIGATE_EVENT = 'aec:navigate';

export function routeFromHash(hash: string): Route {
  if (hash === HASHES.game) return 'game';
  if (hash === HASHES.settings) return 'settings';
  return 'prepare';
}

function subscribe(onChange: () => void): () => void {
  const events = ['hashchange', 'popstate', NAVIGATE_EVENT];
  events.forEach((event) => window.addEventListener(event, onChange));
  return () => events.forEach((event) => window.removeEventListener(event, onChange));
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => routeFromHash(window.location.hash));
}

/** Opens a screen. `replace` swaps the current history entry instead of adding one. */
export function navigate(route: Route, { replace = false } = {}): void {
  whenHistorySettled(() => {
    const url = `${window.location.pathname}${window.location.search}${HASHES[route]}`;
    const state = { from: routeFromHash(window.location.hash) };
    if (replace) window.history.replaceState(state, '', url);
    else window.history.pushState(state, '', url);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  });
}

/** The screen that opened the current one; null when it was opened by its address. */
function openedFrom(): Route | null {
  const state: unknown = window.history.state;
  if (typeof state !== 'object' || state === null || !('from' in state)) return null;
  const { from } = state;
  return from === 'prepare' || from === 'game' || from === 'settings' ? from : null;
}

/**
 * Returns to a screen: through the browser history when the user came from it (so the system back
 * button stays consistent), otherwise by replacing the current entry.
 */
export function goBackTo(route: Route): void {
  whenHistorySettled(() => {
    // A reload with a sheet open leaves the sheet's entry above the screen's own: skip both.
    if (openedFrom() === route) window.history.go(isOverlayEntry() ? -2 : -1);
    else navigate(route, { replace: true });
  });
}

/** Closes a screen: returns to the one that opened it, or to Prepare if there is none. */
export function goBack(): void {
  whenHistorySettled(() => goBackTo(openedFrom() ?? 'prepare'));
}
