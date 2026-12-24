import { useMessages } from '@presentation/i18n/useMessages';
import { hrefFor, type Route } from '@presentation/navigation/router';
import { CardsIcon, GearIcon } from './icons';

interface TabBarProps {
  route: Route;
  /** Where the Prepare tab leads: back to the drawn game if the players left it for Settings. */
  prepareRoute: Route;
}

export function TabBar({ route, prepareRoute }: TabBarProps) {
  const t = useMessages();
  const tabs = [
    { route: prepareRoute, active: route !== 'settings', label: t.nav.prepare, Icon: CardsIcon },
    {
      route: 'settings' as const,
      active: route === 'settings',
      label: t.nav.settings,
      Icon: GearIcon,
    },
  ];
  return (
    <nav
      aria-label={t.nav.label}
      className="grid grid-cols-2 border-t border-slate-800 bg-slate-900 wide:flex wide:gap-1 wide:border-0 wide:bg-transparent"
    >
      {tabs.map(({ route: target, active, label, Icon }) => (
        <a
          key={label}
          href={hrefFor(target)}
          aria-current={active ? 'page' : undefined}
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-slate-400 aria-[current=page]:text-violet-300 wide:min-h-11 wide:flex-row wide:gap-2 wide:rounded-xl wide:px-4 wide:text-sm wide:hover:text-slate-200 wide:aria-[current=page]:bg-slate-800"
        >
          <Icon />
          {label}
        </a>
      ))}
    </nav>
  );
}
