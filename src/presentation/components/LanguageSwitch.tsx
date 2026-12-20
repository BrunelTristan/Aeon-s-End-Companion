import { useMessages } from '@presentation/i18n/useMessages';
import { LOCALES, usePreferencesStore } from '@presentation/state/preferencesStore';

export function LanguageSwitch() {
  const t = useMessages();
  const locale = usePreferencesStore((state) => state.locale);
  const setLocale = usePreferencesStore((state) => state.setLocale);

  return (
    <div role="group" aria-label={t.language.label} className="flex rounded-lg bg-slate-800 p-1">
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={locale === option}
          onClick={() => setLocale(option)}
          className="min-h-11 min-w-11 rounded-md px-3 text-sm font-medium text-slate-300 aria-pressed:bg-violet-600 aria-pressed:text-white"
        >
          {t.language[option]}
        </button>
      ))}
    </div>
  );
}
