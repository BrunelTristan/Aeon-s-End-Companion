import type { ReactNode } from 'react';
import { useWideScreen } from '@presentation/state/useWideScreen';

interface ScreenProps {
  title: string;
  /** A control before the title, such as a back button. */
  leading?: ReactNode;
  children: ReactNode;
  /** The main button: within reach of the thumb on a phone, in the title bar on a wide screen. */
  action?: ReactNode;
  /** Why the last action failed. Always in sight, whatever the scroll position. */
  alert?: ReactNode;
  /** The app's navigation: below everything on a phone, in the title bar on a wide screen. */
  tabs?: ReactNode;
}

/** On a very wide screen the bars reach the edges, but the content stops at 96rem. */
const GUTTER = 'px-4 wide:px-[max(1.5rem,calc((100%-96rem)/2))]';

/** Page frame: title bar, scrolling content, main action and navigation. */
export function Screen({ title, leading, children, action, alert, tabs }: ScreenProps) {
  const wide = useWideScreen();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header
        className={`flex min-h-14 items-center gap-1 border-b border-slate-800 wide:min-h-16 ${GUTTER}`}
      >
        {leading}
        <h1 className="text-lg font-bold text-violet-300 wide:text-xl">{title}</h1>
        {wide && (
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {tabs}
            {action}
          </div>
        )}
      </header>
      {wide && alert && <div className={`pt-4 empty:hidden ${GUTTER}`}>{alert}</div>}
      <main className={`min-h-0 flex-1 overflow-y-auto py-4 ${GUTTER}`}>{children}</main>
      {!wide && action && (
        <div className="space-y-2 border-t border-slate-800 px-4 py-3">
          {alert}
          {action}
        </div>
      )}
      {!wide && tabs}
    </div>
  );
}

/** A titled block of a screen. */
export function Section({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
