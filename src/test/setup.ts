import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { whenHistorySettled } from '@presentation/navigation/overlayHistory';
import { en } from '@presentation/i18n/en';
import { useMessagesStore } from '@presentation/i18n/messagesStore';
import { INITIAL_APP_DATA, useAppDataStore } from '@presentation/state/appDataStore';
import { INITIAL_GAME, useGameStore } from '@presentation/state/gameStore';
import { setWideScreen } from './wideScreen';

beforeEach(() => setWideScreen(false));

afterEach(async () => {
  cleanup();
  // A sheet still open at the end of a test removes its history entry asynchronously.
  await new Promise<void>(whenHistorySettled);
  localStorage.clear();
  sessionStorage.clear();
  useAppDataStore.setState(INITIAL_APP_DATA);
  useGameStore.setState(INITIAL_GAME);
  useMessagesStore.setState({ en }, true);
  window.history.replaceState(null, '', '/');
});
