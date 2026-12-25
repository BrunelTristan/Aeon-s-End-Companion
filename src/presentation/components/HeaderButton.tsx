import type { ReactNode } from 'react';

interface HeaderButtonProps {
  label: string;
  /** The end of the title bar it sits on, if any: its icon lines up with the content's edge. */
  side?: 'left' | 'right';
  onClick: () => void;
  children: ReactNode;
}

const EDGE = { left: '-ml-3', right: '-mr-3' };

/** An icon button of a screen's title bar. */
export function HeaderButton({ label, side, onClick, children }: HeaderButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-slate-300 wide:hover:bg-slate-800 ${side ? EDGE[side] : ''}`}
    >
      {children}
    </button>
  );
}
