import { useEffect, type ReactNode } from 'react';
import { useDependencies } from './dependencies/DependenciesContext';
import { useMessages } from './i18n/useMessages';
import { useRoute } from './navigation/router';
import { AboutScreen } from './screens/AboutScreen';
import { FirstLaunchScreen } from './screens/FirstLaunchScreen';
import { GameScreen } from './screens/GameScreen';
import { HelpScreen } from './screens/HelpScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PlayScreen } from './screens/PlayScreen';
import { PrepareScreen } from './screens/PrepareScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { useAppDataStore } from './state/appDataStore';
import { useGameStore } from './state/gameStore';
import { usePreferencesStore } from './state/preferencesStore';

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] wide:max-w-none">
      {children}
    </div>
  );
}

/**
 * Loads the catalogue and the collection once, when the app starts, and gives back the game kept on
 * the device with the catalogue's current content.
 */
function useAppData() {
  const { getCatalog, getCollection } = useDependencies();
  const { loaded, failed } = useAppDataStore.getState();
  const { restore } = useGameStore.getState();
  useEffect(() => {
    Promise.all([getCatalog.execute(), getCollection.execute()])
      .then(([catalog, collection]) => {
        restore(catalog);
        loaded(catalog, collection);
      })
      .catch(failed);
  }, [getCatalog, getCollection, loaded, failed, restore]);
}

export function App() {
  const t = useMessages();
  const locale = usePreferencesStore((state) => state.locale);
  const status = useAppDataStore((state) => state.status);
  const collection = useAppDataStore((state) => state.collection);
  const route = useRoute();
  useAppData();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  if (status === 'loading') {
    return (
      <Shell>
        <p role="status" className="m-auto text-slate-400">
          {t.app.loading}
        </p>
      </Shell>
    );
  }
  if (status === 'error') {
    return (
      <Shell>
        <p role="alert" className="m-auto px-6 text-center text-red-200">
          {t.app.loadError}
        </p>
      </Shell>
    );
  }
  if (collection === null) {
    return (
      <Shell>
        <FirstLaunchScreen />
      </Shell>
    );
  }
  return (
    <Shell>
      {route === 'home' && <HomeScreen />}
      {route === 'settings' && <SettingsScreen />}
      {route === 'help' && <HelpScreen />}
      {route === 'about' && <AboutScreen />}
      {route === 'game' && <GameScreen />}
      {route === 'play' && <PlayScreen />}
      {route === 'prepare' && <PrepareScreen />}
    </Shell>
  );
}
