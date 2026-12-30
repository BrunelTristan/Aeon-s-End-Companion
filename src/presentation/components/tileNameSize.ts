/** Japanese breaks after any character, so its characters never make a long word. */
const BREAKS = /[\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・-]+/u;

const longestWordOf = (name: string): number =>
  Math.max(...name.split(BREAKS).map((word) => word.length));

/**
 * Font size class for a card name on a narrow market tile (about 90 px of text on a 360 px phone).
 * Browsers without a hyphenation dictionary would otherwise split a long word anywhere,
 * so names whose longest unbreakable word is very long get a smaller font.
 */
export function tileNameSize(name: string): string {
  const longestWord = longestWordOf(name);
  if (longestWord >= 16) return 'text-[11px]';
  if (longestWord >= 14) return 'text-xs';
  return 'text-[13px]';
}

/**
 * The same for a market tile of the play page, where the cost is beside the name: about 70 px of
 * text on a phone and on a computer. A tablet has more room.
 */
export function besideCostNameSize(name: string): string {
  const longestWord = longestWordOf(name);
  if (longestWord >= 11) return 'text-[11px] tracking-tight wide:max-[1099px]:text-[13px]';
  if (longestWord >= 10) return 'text-xs wide:max-[1099px]:text-[13px]';
  return 'text-[13px]';
}

/** The same for the hand of a mage on a wide screen, whose tiles are the smallest. */
export const handNameSize = (name: string): string =>
  longestWordOf(name) >= 12 ? 'wide:text-[10px] wide:tracking-tighter' : '';
