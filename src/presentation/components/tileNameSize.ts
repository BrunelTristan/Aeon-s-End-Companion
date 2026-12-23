/**
 * Font size class for a card name on a narrow market tile (about 90 px of text on a 360 px phone).
 * Browsers without a hyphenation dictionary would otherwise split a long word anywhere,
 * so names whose longest unbreakable word is very long get a smaller font.
 */
export function tileNameSize(name: string): string {
  const longestWord = Math.max(...name.split(/[\s-]+/).map((word) => word.length));
  if (longestWord >= 16) return 'text-[11px]';
  if (longestWord >= 14) return 'text-xs';
  return 'text-[13px]';
}
