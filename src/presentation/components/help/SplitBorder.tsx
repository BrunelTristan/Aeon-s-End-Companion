import type { ReactNode } from 'react';
import { PLACE_COLORS, PLACE_LOOKS, type CardPlace } from '../placeLooks';

/** Halves on the diagonal, thirds or quarters: an equal part of the border for each place. */
function splitColors(places: readonly CardPlace[]): string {
  const part = 100 / places.length;
  const stops = places.map(
    (place, index) =>
      `${PLACE_COLORS[place]} ${String(index * part)}% ${String((index + 1) * part)}%`,
  );
  return places.length === 2
    ? `linear-gradient(135deg, ${stops.join(', ')})`
    : `conic-gradient(${stops.join(', ')})`;
}

/** An icon button that exists in several places: its border has the colour of each of them. */
export function SplitBorder({
  places,
  children,
}: {
  places: readonly CardPlace[];
  children: ReactNode;
}) {
  const [place] = places;
  if (place && places.length === 1) {
    return (
      <span
        className={`flex size-11 items-center justify-center rounded-[10px] border ${PLACE_LOOKS[place]}`}
      >
        {children}
      </span>
    );
  }
  return (
    <span
      className="flex size-11 rounded-[10px] p-0.5"
      style={{ backgroundImage: splitColors(places) }}
    >
      <span className="flex flex-1 items-center justify-center rounded-lg bg-slate-900 text-slate-200">
        {children}
      </span>
    </span>
  );
}
