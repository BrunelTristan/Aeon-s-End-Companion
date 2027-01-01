import type { SideBoard, SideBoardLine } from '@domain/catalog/Nemesis';
import { changeLife, changeNemesisTokens, type Battle } from './Battle';

type Limit = Pick<SideBoardLine, 'upTo'>;

/** The numbers of tokens that a line is for. */
export interface TokenRange {
  readonly from: number;
  readonly to: number;
}

/** The lines of a side board, each with the numbers of tokens it is for. */
export const boardRanges = <Line extends Limit>(
  lines: readonly Line[],
): readonly (TokenRange & { readonly line: Line })[] =>
  lines.map((line, index) => ({
    line,
    from: (lines[index - 1]?.upTo ?? -1) + 1,
    to: line.upTo,
  }));

/** The spaces of a line. They are numbered from 1 on the whole board: no token takes no space. */
export function boardSpaces({ from, to }: TokenRange): readonly number[] {
  const first = Math.max(1, from);
  return Array.from({ length: to - first + 1 }, (_, index) => first + index);
}

/** The place of the only line to resolve with this many tokens. */
export function currentLine(lines: readonly Limit[], tokens: number): number {
  const index = lines.findIndex(({ upTo }) => tokens <= upTo);
  return index === -1 ? lines.length - 1 : index;
}

/** Does what the app can do of the current line. Changes nothing when the players do all of it. */
export function resolveSideBoard(battle: Battle, { lines }: SideBoard): Battle {
  if (battle.nemesisTokens === null) return battle;
  const effect = lines[currentLine(lines, battle.nemesisTokens)]?.effect;
  if (!effect) return battle;
  return 'tokens' in effect
    ? changeNemesisTokens(battle, effect.tokens)
    : changeLife(battle, { kind: 'gravehold' }, -effect.graveholdDamage);
}
