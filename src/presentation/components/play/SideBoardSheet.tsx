import { useState } from 'react';
import { boardRanges, boardSpaces, currentLine } from '@domain/battle/SideBoard';
import type { SideBoard } from '@domain/catalog/Nemesis';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CheckIcon, NemesisTokenIcon } from '../icons';
import { Sheet } from '../Sheet';
import { NemesisTokenBox } from './NemesisTokenBox';
import type { ShownNemesisToken } from './useNemesisToken';

interface SideBoardSheetProps {
  board: SideBoard;
  token: ShownNemesisToken;
  /** What the last action was; null when no action is left to undo. */
  lastAction: string | null;
  onChangeTokens: (change: number) => void;
  /** Does what the current line says. */
  onResolve: () => void;
  onClose: () => void;
}

/**
 * The side board of the nemesis: one line for each range of tokens. The current one is highlighted,
 * with a button for what the app can do of it. It stays open for the cards that use it twice.
 */
export function SideBoardSheet({
  board,
  token,
  lastAction,
  onChangeTokens,
  onResolve,
  onClose,
}: SideBoardSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  /** The last line resolved, until the players count tokens, and how many were. */
  const [resolved, setResolved] = useState<{ index: number; times: number } | null>(null);
  const ranges = boardRanges(board.lines);
  const current = currentLine(board.lines, token.count);

  return (
    <Sheet
      title={localize(board.name)}
      controls={
        <NemesisTokenBox
          token={token}
          before={null}
          onChange={(change) => {
            setResolved(null);
            onChangeTokens(change);
          }}
          className="h-11.5 w-36 shrink-0 wide:w-42.5"
          numberSize="text-[26px]"
        />
      }
      onClose={onClose}
      tall
    >
      <p className="mb-2 text-sm leading-tight text-slate-300">{localize(board.rule)}</p>
      <p aria-live="polite" className="sr-only">
        {/* Two lines in a row can do the same: a new element makes a screen reader say both. */}
        {resolved && <span key={resolved.times}>{lastAction}</span>}
      </p>
      <ol className="space-y-1.5">
        {ranges.map(({ line: { text, effect, defeat }, from, to }, index) => {
          const isCurrent = index === current;
          const range =
            index === ranges.length - 1 ? `${String(from)}+` : `${String(from)}–${String(to)}`;
          const look = !isCurrent
            ? 'border-slate-700'
            : defeat
              ? 'border-rose-400 bg-rose-950 ring-1 ring-rose-400'
              : 'border-green-400 bg-green-950 ring-1 ring-green-400';
          return (
            <li
              key={to}
              aria-current={isCurrent ? 'true' : undefined}
              className={`rounded-xl border px-2.5 py-1.75 leading-snug wide:grid wide:min-h-15 wide:grid-cols-[8.25rem_7.5rem_1fr_auto] wide:items-center wide:gap-3.5 wide:px-3.5 wide:text-[17px] ${look}`}
            >
              <div className="flex items-center justify-between gap-2 wide:contents">
                <h3 className={`font-bold ${defeat ? 'text-rose-300' : 'text-green-300'}`}>
                  {format(localize(board.range), { range })}
                </h3>
                <span aria-hidden="true" className="flex gap-1">
                  {boardSpaces({ from, to }).map((space) => (
                    <span
                      key={space}
                      className={`flex size-5.5 items-center justify-center rounded-[5px] border text-2xl wide:size-6.5 wide:text-[28px] ${space <= token.count ? 'border-green-400 bg-green-900' : 'border-slate-500'}`}
                    >
                      {space <= token.count && <NemesisTokenIcon look={token.look} />}
                    </span>
                  ))}
                </span>
              </div>
              <p className={isCurrent ? 'text-white' : 'text-slate-300'}>{localize(text)}</p>
              <div className="wide:max-w-48">
                {resolved?.index === index && (
                  <p
                    aria-hidden="true"
                    className="flex min-h-7 items-center gap-1.5 text-sm leading-tight font-semibold text-slate-200 wide:mb-1"
                  >
                    <CheckIcon strokeWidth="3.5" className="size-4.5 shrink-0 text-green-300" />
                    {lastAction}
                  </p>
                )}
                {isCurrent && effect && (
                  <button
                    type="button"
                    onClick={() => {
                      setResolved({ index, times: (resolved?.times ?? 0) + 1 });
                      onResolve();
                    }}
                    className="mt-1.5 min-h-11 w-full rounded-[10px] border border-green-400 bg-green-800 px-3.5 py-1 text-[15px] leading-tight font-bold text-white hover:bg-green-700 wide:mt-0"
                  >
                    {'tokens' in effect
                      ? localize(effect.label)
                      : format(t.play.graveholdSuffers, { n: effect.graveholdDamage })}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Sheet>
  );
}
