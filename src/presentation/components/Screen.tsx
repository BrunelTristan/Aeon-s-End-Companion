import type { ReactNode } from 'react';

interface ScreenProps {
  title: string;
  /** A control before the title, such as a back button. */
  leading?: ReactNode;
  children: ReactNode;
  /** Kept at the bottom, within reach of the thumb. */
  footer?: ReactNode;
}

/** Page frame: title bar, scrolling content, and an optional action bar at the bottom. */
export function Screen({ title, leading, children, footer }: ScreenProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex min-h-14 items-center gap-1 border-b border-slate-800 px-4">
        {leading}
        <h1 className="text-lg font-bold text-violet-300">{title}</h1>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</main>
      {footer && <div className="space-y-2 border-t border-slate-800 px-4 py-3">{footer}</div>}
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
