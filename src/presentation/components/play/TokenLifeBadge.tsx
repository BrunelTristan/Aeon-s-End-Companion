import { HeartIcon } from '../icons';

interface TokenLifeBadgeProps {
  life: number;
  /** Where the badge goes on what is counted, which must be `relative`. */
  className: string;
}

/**
 * The life of each token of the nemesis, while a card gives them some. Only a note: a tap goes to
 * what is under it. The control that holds it carries the text for a screen reader.
 */
export const TokenLifeBadge = ({ life, className }: TokenLifeBadgeProps) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute flex items-center gap-0.5 rounded-full border border-rose-400 bg-slate-900 px-1.5 py-0.5 text-xs leading-none font-bold text-white ${className}`}
  >
    {life}
    <HeartIcon width="0.85em" height="0.85em" />
  </span>
);
