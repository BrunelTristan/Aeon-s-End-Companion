import type { PlayerCount } from '@domain/setup/SetupChoices';

/**
 * Wide-screen columns for the mages, on top of the phone's two: one per player. Four in a row need a
 * computer, so a tablet shows them 2 × 2. Full class names, for Tailwind.
 */
export const MAGE_COLUMNS: Readonly<Record<PlayerCount, string>> = {
  1: 'wide:grid-cols-1',
  2: '',
  3: 'wide:grid-cols-3',
  4: 'min-[1100px]:wide:grid-cols-4',
};
