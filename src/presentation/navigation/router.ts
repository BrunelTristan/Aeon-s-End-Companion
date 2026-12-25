import { useSyncExternalStore } from 'react';
import { isOverlayEntry, whenHistorySettled } from './overlayHistory';

/** The screens that have an address. Hash routing keeps the static build working on any host. */
export type Route = 'prepare' | 'game' | 'play' | 'settings';

const HASHES: Readonly<Record<Route, string>> = {
  prepare: '#/',
  game: '#/game',
  play: '#/play',
  settings: '#/settings',
};

const NAVIGATE_EVENT = 'aec:navigate';

export function routeFromHash(hash: string): Route {
  const routes = Object.keys(HASHES) as Route[];
  return routes.find((route) => HASHES[route] === hash) ?? 'prepare';
}

function subscribe(onChange: () => void): () => void {
  const events = ['hashchange', 'popstate', NAVIGATE_EVENT];
  events.forEach((event) => window.addEventListener(event, onChange));
  return () => events.forEach((event) => window.removeEventListener(event, onChange));
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => routeFromHash(window.location.hash));
}

/**
 * Opens a screen. `replace` swaps the current history entry instead of adding one: the new screen
 * then closes to the one that had opened the swapped one.
 */
export function navigate(route: Route, { replace = false } = {}): void {
  whenHistorySettled(() => {
    const url = `${window.location.pathname}${window.location.search}${HASHES[route]}`;
    const from = replace ? openedFrom() : routeFromHash(window.location.hash);
    const state = { from };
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
  return typeof from === 'string' && Object.hasOwn(HASHES, from) ? (from as Route) : null;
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
