import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { whenHistorySettled } from '@presentation/navigation/overlayHistory';
import { INITIAL_APP_DATA, useAppDataStore } from '@presentation/state/appDataStore';
import { INITIAL_GAME, useGameStore } from '@presentation/state/gameStore';

afterEach(async () => {
  cleanup();
  // A sheet still open at the end of a test removes its history entry asynchronously.
  await new Promise<void>(whenHistorySettled);
  localStorage.clear();
  sessionStorage.clear();
  useAppDataStore.setState(INITIAL_APP_DATA);
  useGameStore.setState(INITIAL_GAME);
  window.history.replaceState(null, '', '/');
});
