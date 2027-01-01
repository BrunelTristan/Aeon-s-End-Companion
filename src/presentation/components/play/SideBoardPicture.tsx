import { boardRanges, boardSpaces, currentLine } from '@domain/battle/SideBoard';
import type { SideBoardLine } from '@domain/catalog/Nemesis';

interface SideBoardPictureProps {
  lines: readonly Pick<SideBoardLine, 'upTo' | 'defeat'>[];
  tokens: number;
}

/** A side board drawn very small: its spaces line by line, the tokens on them, and the current line. */
export function SideBoardPicture({ lines, tokens }: SideBoardPictureProps) {
  const current = currentLine(lines, tokens);
  return (
    <span aria-hidden="true" className="flex flex-col">
      {boardRanges(lines).map(({ line: { defeat }, from, to }, index) => (
        <span
          key={to}
          className={`flex gap-0.5 rounded-[3px] px-0.75 py-px ${index === current ? (defeat ? 'bg-rose-800' : 'bg-green-700') : ''}`}
        >
          {boardSpaces({ from, to }).map((space) => (
            <span
              key={space}
              className={`size-2 rounded-xs border ${space <= tokens ? 'border-green-300 bg-green-300' : defeat ? 'border-rose-400' : index === current ? 'border-green-100' : 'border-green-300/45'}`}
            />
          ))}
        </span>
      ))}
    </span>
  );
}
