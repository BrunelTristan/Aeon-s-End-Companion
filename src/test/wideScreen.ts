import {
  COMPUTER_SCREEN_QUERY,
  LARGE_SCREEN_QUERY,
  WIDE_SCREEN_QUERY,
} from '@presentation/state/useWideScreen';

let matching: readonly string[] = [];
const listeners = new Set<() => void>();

/** jsdom has no layout: says whether the screen is a phone (the default), a tablet or a computer, large or not. */
export function setScreen(screen: 'phone' | 'tablet' | 'computer' | 'large'): void {
  matching = {
    phone: [],
    tablet: [WIDE_SCREEN_QUERY],
    computer: [WIDE_SCREEN_QUERY, COMPUTER_SCREEN_QUERY],
    large: [WIDE_SCREEN_QUERY, COMPUTER_SCREEN_QUERY, LARGE_SCREEN_QUERY],
  }[screen];
  window.matchMedia = (media) =>
    ({
      media,
      get matches() {
        return matching.includes(media);
      },
      addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    }) as unknown as MediaQueryList;
  listeners.forEach((listener) => listener());
}

/** A tablet or a phone, for what does not differ on a computer. */
export const setWideScreen = (wide: boolean): void => setScreen(wide ? 'tablet' : 'phone');
