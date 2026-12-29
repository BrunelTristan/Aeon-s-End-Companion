/** Lower case without accents, so "nemesis" finds "Némésis". The Polish ł has no accent to remove. */
export const normalizeForSearch = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('ł', 'l');

/** True when any of the texts contains the query, ignoring case and accents. */
export function matchesSearch(query: string, ...texts: string[]): boolean {
  const wanted = normalizeForSearch(query.trim());
  return wanted === '' || texts.some((text) => normalizeForSearch(text).includes(wanted));
}
