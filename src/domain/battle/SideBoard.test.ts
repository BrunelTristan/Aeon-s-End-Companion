import { describe, expect, it } from 'vitest';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { constantRandom, huskTrack, testCatalog } from '../../test/catalogFixtures';
import { startBattle, type Battle } from './Battle';
import { boardRanges, boardSpaces, currentLine, resolveSideBoard } from './SideBoard';

function battleWith(nemesisTokens: number | null): Battle {
  const random = constantRandom(0);
  const drawn = drawGameSetup(testCatalog(), DEFAULT_SETUP_CHOICES, random);
  if (!drawn.ok) throw new Error('Draw failed');
  return { ...startBattle(drawn.value, random), nemesisTokens, nemesisTokenLimits: { max: 15 } };
}

describe('SideBoard', () => {
  it('starts each line after the one before', () => {
    expect(boardRanges(huskTrack.lines).map(({ from, to }) => [from, to])).toEqual([
      [0, 3],
      [4, 6],
      [7, 10],
      [11, 12],
      [13, 15],
    ]);
  });

  it('has one space for each token, and none for zero', () => {
    const spaces = boardRanges(huskTrack.lines).map(boardSpaces);
    expect(spaces.map(({ length }) => length)).toEqual([3, 3, 4, 2, 3]);
    expect(spaces.flat()).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
  });

  it.each([
    [0, 0],
    [3, 0],
    [4, 1],
    [6, 1],
    [7, 2],
    [10, 2],
    [11, 3],
    [12, 3],
    [13, 4],
    [15, 4],
    [16, 4],
  ])('resolves only the line of the current tokens (%i: line %i)', (tokens, line) => {
    expect(currentLine(huskTrack.lines, tokens)).toBe(line);
  });

  it.each([
    [2, 6, 30],
    [5, 7, 30],
    [8, 8, 25],
    [12, 11, 30],
  ])('does what the line says (%i tokens)', (before, tokens, gravehold) => {
    const after = resolveSideBoard(battleWith(before), huskTrack);
    expect(after.nemesisTokens).toBe(tokens);
    expect(after.graveholdLife).toBe(gravehold);
  });

  it('changes nothing on a line without an effect, nor without tokens', () => {
    for (const battle of [battleWith(13), battleWith(null)]) {
      expect(resolveSideBoard(battle, huskTrack)).toBe(battle);
    }
  });
});
