import type { ReactNode } from 'react';
import { useWideScreen } from '@presentation/state/useWideScreen';
import { ChevronDownIcon } from '../icons';

const FRAME = 'rounded-xl border border-slate-700 bg-slate-900';

/** A part of the help: opened with a tap on a phone, always in full on a wide screen. */
export function HelpTopic({ title, children }: { title: string; children: ReactNode }) {
  const wide = useWideScreen();
  if (wide) {
    return (
      <section className={`${FRAME} p-4`}>
        <h2 className="mb-1.5 font-bold text-slate-50">{title}</h2>
        {children}
      </section>
    );
  }
  return (
    <details className={`group ${FRAME}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3.5 font-semibold text-slate-100 [&::-webkit-details-marker]:hidden">
        <h2>{title}</h2>
        <ChevronDownIcon className="shrink-0 text-slate-400 group-open:rotate-180" />
      </summary>
      <div className="px-3.5 pt-1 pb-3.5">{children}</div>
    </details>
  );
}
