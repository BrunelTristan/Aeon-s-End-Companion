import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Language } from '@domain/shared/Language';
import de from '@presentation/flags/de.svg?no-inline';
import en from '@presentation/flags/en.svg?no-inline';
import fr from '@presentation/flags/fr.svg?no-inline';
import ja from '@presentation/flags/ja.svg?no-inline';
import pl from '@presentation/flags/pl.svg?no-inline';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { LANGUAGE_NAMES } from '@presentation/i18n/en';
import { useMessages } from '@presentation/i18n/useMessages';
import { changeLanguage } from '@presentation/state/changeLanguage';
import { LOCALES, usePreferencesStore, type Locale } from '@presentation/state/preferencesStore';
import { CheckIcon, ChevronDownIcon } from './icons';
import { useDismiss } from './useDismiss';

/** Images rather than emoji: Windows has no flag emoji and shows two letters instead. */
const FLAGS: Record<Language, string> = { en, fr, de, pl, ja };

const Flag = ({ locale }: { locale: Locale }) => (
  <img src={FLAGS[locale]} alt="" width="30" height="20" className="shrink-0" />
);

/**
 * The languages in a combo box, each with its flag. Not a native select, which cannot show images
 * in every browser. The focus stays on the box; the arrow keys move through the open list.
 */
export function LanguageSwitch() {
  const t = useMessages();
  const { getCatalog } = useDependencies();
  const current = usePreferencesStore((state) => state.locale);
  /** The language chosen while its texts are loading. */
  const [chosen, setChosen] = useState<Locale | null>(null);
  const [failed, setFailed] = useState(false);
  const locale = chosen ?? current;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Locale>(locale);
  const area = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const id = useId();
  const optionId = (option: Locale) => `${id}-${option}`;
  useDismiss(area, open, () => setOpen(false));

  const toggle = () => {
    setActive(locale);
    setOpen(!open);
  };

  const choose = (option: Locale) => {
    setOpen(false);
    setFailed(false);
    setChosen(option);
    void changeLanguage(option, getCatalog)
      .catch(() => setFailed(true))
      .finally(() => setChosen((latest) => (latest === option ? null : latest)));
    box.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = LOCALES.length - 1;
    const index = LOCALES.indexOf(active);
    const targets: Partial<Record<string, number>> = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (event.key === 'Tab') {
      setOpen(false);
    } else if (target !== undefined) {
      event.preventDefault();
      if (open) setActive(LOCALES[target] ?? locale);
      else toggle();
    } else if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      choose(active);
    }
  };

  return (
    <div ref={area} className="relative">
      <button
        ref={box}
        type="button"
        role="combobox"
        aria-label={t.language.label}
        aria-haspopup="listbox"
        aria-busy={chosen !== null}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? optionId(active) : undefined}
        onClick={toggle}
        onKeyDown={onKeyDown}
        className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-left font-semibold text-slate-100 wide:hover:bg-slate-800"
      >
        <Flag locale={locale} />
        <span lang={locale} className="flex-1">
          {LANGUAGE_NAMES[locale]}
        </span>
        <ChevronDownIcon className={`text-slate-400 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          id={id}
          role="listbox"
          aria-label={t.language.label}
          className="absolute inset-x-0 top-full z-40 mt-1 rounded-2xl border border-slate-600 bg-slate-900 p-1.5 shadow-[0_12px_30px_#000a]"
        >
          {LOCALES.map((option) => (
            <button
              key={option}
              id={optionId(option)}
              type="button"
              role="option"
              lang={option}
              tabIndex={-1}
              aria-selected={option === locale}
              onClick={() => choose(option)}
              onPointerEnter={() => setActive(option)}
              className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left font-semibold text-slate-100 ${option === active ? 'bg-slate-800' : ''}`}
            >
              <Flag locale={option} />
              <span className="flex-1">{LANGUAGE_NAMES[option]}</span>
              {option === locale && <CheckIcon className="text-violet-400" />}
            </button>
          ))}
        </div>
      )}
      {failed && (
        <p role="alert" className="mt-2 rounded-xl bg-red-950/70 p-3 text-sm text-red-100">
          {t.language.loadError}
        </p>
      )}
    </div>
  );
}
