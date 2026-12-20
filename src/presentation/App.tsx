import { useEffect } from 'react';
import { FeatureCard } from './components/FeatureCard';
import { LanguageSwitch } from './components/LanguageSwitch';
import { useMessages } from './i18n/useMessages';
import { usePreferencesStore } from './state/preferencesStore';

const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? 'dev';

export function App() {
  const t = useMessages();
  const locale = usePreferencesStore((state) => state.locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
        <h1 className="text-lg font-bold text-violet-300">{t.app.title}</h1>
        <LanguageSwitch />
      </header>

      <main className="flex-1 space-y-4 px-4 py-6">
        <p className="text-slate-300">{t.app.tagline}</p>
        <FeatureCard
          title={t.home.setupTitle}
          description={t.home.setupDescription}
          badge={t.home.comingSoon}
        />
        <FeatureCard
          title={t.home.tableTitle}
          description={t.home.tableDescription}
          badge={t.home.comingSoon}
        />
      </main>

      <footer className="px-4 py-3 text-xs text-slate-500">
        {t.app.version} {APP_VERSION}
      </footer>
    </div>
  );
}
