interface PilePlaceProps {
  /** A number or a word. */
  place: string;
  /** The place is a word. */
  isEnd: boolean;
}

/** The place of a nemesis card in its pile, before the card. */
export const PilePlace = ({ place, isEnd }: PilePlaceProps) => (
  <span
    className={`w-12.5 shrink-0 text-right text-xs font-semibold ${isEnd ? 'text-violet-300' : 'text-slate-400'}`}
  >
    {place}
  </span>
);
