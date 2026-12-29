import { useSyncExternalStore } from 'react';
import { isOverlayEntry, travelBack, whenHistorySettled } from './overlayHistory';

/** The screens that have an address. Hash routing keeps the static build working on any host. */
export type Route = 'home' | 'prepare' | 'game' | 'play' | 'settings' | 'help' | 'about';

const HASHES: Readonly<Record<Route, string>> = {
  home: '#/',
  prepare: '#/prepare',
  game: '#/game',
  play: '#/play',
  settings: '#/settings',
  help: '#/help',
  about: '#/about',
};

const NAVIGATE_EVENT = 'aec:navigate';

export function routeFromHash(hash: string): Route {
  const routes = Object.keys(HASHES) as Route[];
  return routes.find((route) => HASHES[route] === hash) ?? 'home';
}

function subscribe(onChange: () => void): () => void {
  const events = ['hashchange', 'popstate', NAVIGATE_EVENT];
  events.forEach((event) => window.addEventListener(event, onChange));
  return () => events.forEach((event) => window.removeEventListener(event, onChange));
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => routeFromHash(window.location.hash));
}

/** The screens below the current one in the history, the first one opened first. */
function screensBelow(): readonly Route[] {
  const state: unknown = window.history.state;
  if (typeof state !== 'object' || state === null || !('below' in state)) return [];
  const { below } = state;
  const isRoute = (route: unknown): route is Route =>
    typeof route === 'string' && Object.hasOwn(HASHES, route);
  return Array.isArray(below) ? below.filter(isRoute) : [];
}

/** How many history entries separate the current one from a screen below it; null if it is not there. */
function stepsTo(route: Route): number | null {
  const below = screensBelow();
  const index = below.lastIndexOf(route);
  // A sheet, open or left by a reload, has its own entry above the one of its screen.
  return index < 0 ? null : below.length - index + (isOverlayEntry() ? 1 : 0);
}

/**
 * Opens a screen. `replace` swaps the current history entry instead of adding one: the new screen
 * then closes to the one that had opened the swapped one.
 */
export function navigate(route: Route, { replace = false } = {}): void {
  whenHistorySettled(() => {
    if (replace && isOverlayEntry()) {
      travelBack(1);
      navigate(route, { replace });
      return;
    }
    const url = `${window.location.pathname}${window.location.search}${HASHES[route]}`;
    const below = screensBelow();
    const state = { below: replace ? below : [...below, routeFromHash(window.location.hash)] };
    // The entry of an open sheet or menu gives its place: going back must not stop on it.
    if (replace || isOverlayEntry()) window.history.replaceState(state, '', url);
    else window.history.pushState(state, '', url);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  });
}

/** Opens a screen just above another one: going back skips the screens opened in between. */
export function navigateAbove(base: Route, route: Route): void {
  whenHistorySettled(() => {
    const steps = stepsTo(base);
    if (steps !== null && steps > 1) travelBack(steps - 1);
    navigate(route, { replace: true });
  });
}

/**
 * Returns to a screen: through the browser history when it is below the current one (so the system
 * back button stays consistent), otherwise by replacing the current entry.
 */
export function goBackTo(route: Route): void {
  whenHistorySettled(() => {
    const steps = stepsTo(route);
    if (steps === null) navigate(route, { replace: true });
    else window.history.go(-steps);
  });
}

/** Closes a screen: returns to the one that opened it, or to the main page if there is none. */
export function goBack(): void {
  whenHistorySettled(() => goBackTo(screensBelow().at(-1) ?? 'home'));
}
