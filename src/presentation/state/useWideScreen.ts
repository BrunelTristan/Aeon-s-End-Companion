import { useSyncExternalStore } from 'react';

/** Tablets and computers. Same query as the `wide:` Tailwind variant in ../styles/index.css. */
export const WIDE_SCREEN_QUERY = '(min-width: 768px) and (min-height: 480px)';

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(WIDE_SCREEN_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/**
 * Whether there is room for whole cards. Only for a different structure: when the look alone
 * changes, use the `wide:` classes.
 */
export function useWideScreen(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(WIDE_SCREEN_QUERY).matches);
}
