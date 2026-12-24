import { WIDE_SCREEN_QUERY } from '@presentation/state/useWideScreen';

let wide = false;
const listeners = new Set<() => void>();

/** jsdom has no layout: says whether the wide-screen query matches. Phone by default. */
export function setWideScreen(matches: boolean): void {
  wide = matches;
  window.matchMedia = (media) =>
    ({
      media,
      get matches() {
        return media === WIDE_SCREEN_QUERY && wide;
      },
      addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    }) as unknown as MediaQueryList;
  listeners.forEach((listener) => listener());
}
