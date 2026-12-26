import { useSyncExternalStore } from 'react';

/** Tablets and computers. Same query as the `wide:` Tailwind variant in ../styles/index.css. */
export const WIDE_SCREEN_QUERY = '(min-width: 768px) and (min-height: 480px)';

/** Computers only. Same as the `min-[1100px]:wide:` classes. */
export const COMPUTER_SCREEN_QUERY = '(min-width: 1100px) and (min-height: 480px)';

/** A computer where four mages side by side have room for every action. */
export const LARGE_SCREEN_QUERY = '(min-width: 1420px) and (min-height: 480px)';

/** Stable functions, so that a render does not subscribe again. */
function mediaQuery(media: string) {
  const subscribe = (onChange: () => void): (() => void) => {
    const query = window.matchMedia(media);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  };
  return [subscribe, () => window.matchMedia(media).matches] as const;
}

const wideScreen = mediaQuery(WIDE_SCREEN_QUERY);
const computerScreen = mediaQuery(COMPUTER_SCREEN_QUERY);
const largeScreen = mediaQuery(LARGE_SCREEN_QUERY);

/**
 * Whether there is room for whole cards. Only for a different structure: when the look alone
 * changes, use the `wide:` classes.
 */
export const useWideScreen = (): boolean => useSyncExternalStore(...wideScreen);

/** Whether it is a computer. As above, only for a different structure. */
export const useComputerScreen = (): boolean => useSyncExternalStore(...computerScreen);

export const useLargeScreen = (): boolean => useSyncExternalStore(...largeScreen);
