import type { ReactNode } from 'react';

interface HeaderButtonProps {
  label: string;
  /** The side of the title bar it sits on: its icon lines up with the content's edge. */
  side: 'left' | 'right';
  onClick: () => void;
  children: ReactNode;
}

/** An icon button at one end of a screen's title bar. */
export function HeaderButton({ label, side, onClick, children }: HeaderButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-300 wide:hover:bg-slate-800 ${side === 'left' ? '-ml-3' : '-mr-3'}`}
    >
      {children}
    </button>
  );
}
