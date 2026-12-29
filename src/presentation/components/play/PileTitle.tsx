import type { ReactNode } from 'react';

interface PileTitleProps {
  /** How many cards the pile has. */
  count: number;
  children: string;
  /** Beside the title. */
  action?: ReactNode;
}

export const PileTitle = ({ count, children, action }: PileTitleProps) => (
  <div className="flex min-h-13 items-center justify-between gap-2">
    <h3 className="text-[15px] font-bold text-slate-200">
      {children} <span className="ml-0.5 text-slate-400">{count}</span>
    </h3>
    {action}
  </div>
);
