import { useRef, useState } from 'react';
import { useMessages } from '@presentation/i18n/useMessages';
import { goBackTo, navigate } from '@presentation/navigation/router';
import { CloseIcon, GearIcon, HelpIcon, HomeIcon, InfoIcon, MenuIcon } from './icons';
import { useDismiss } from './useDismiss';

/**
 * The menu in the top right corner. Settings, Help and About close back to the screen it was opened
 * on. The game being played is kept: the main page leads back to it.
 */
export function AppMenu() {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useDismiss(area, open, () => {
    if (area.current?.contains(document.activeElement)) button.current?.focus();
    setOpen(false);
  });

  // Opening another screen removes the menu, with its step in the history.
  const items = [
    { label: t.home.menuItem, icon: <HomeIcon />, onClick: () => goBackTo('home') },
    { label: t.settings.title, icon: <GearIcon />, onClick: () => navigate('settings') },
    { label: t.help.title, icon: <HelpIcon />, onClick: () => navigate('help') },
    { label: t.about.title, icon: <InfoIcon />, onClick: () => navigate('about') },
  ];

  return (
    <div ref={area} className="relative -mr-3 shrink-0">
      <button
        ref={button}
        type="button"
        aria-label={t.common.menu}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-300 wide:hover:bg-slate-800 ${open ? 'bg-slate-800' : ''}`}
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>
      {open && (
        <nav
          aria-label={t.common.menu}
          className="absolute top-full right-3 z-40 mt-1 rounded-2xl border border-slate-600 bg-slate-900 p-1.5 shadow-[0_12px_30px_#000a]"
        >
          <ul>
            {items.map(({ label, icon, onClick }) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={onClick}
                  className="flex min-h-12 w-full min-w-47 items-center gap-3.5 rounded-xl px-3.5 text-left font-semibold text-slate-100 hover:bg-slate-800"
                >
                  {icon}
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
