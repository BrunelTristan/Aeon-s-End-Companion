/** Lower case without accents, so "nemesis" finds "Némésis". */
export const normalizeForSearch = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** True when any of the texts contains the query, ignoring case and accents. */
export function matchesSearch(query: string, ...texts: string[]): boolean {
  const wanted = normalizeForSearch(query.trim());
  return wanted === '' || texts.some((text) => normalizeForSearch(text).includes(wanted));
}
