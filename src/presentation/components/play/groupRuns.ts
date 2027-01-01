/** Copies of a card that follow each other in a pile. */
export interface CardRun {
  readonly cardId: string;
  /** Place of the first one; the top of the pile is 0. */
  readonly from: number;
  readonly count: number;
}

/** Groups the copies that follow each other, without changing the order of the pile. */
export function groupRuns(cards: readonly string[]): CardRun[] {
  const runs: CardRun[] = [];
  cards.forEach((cardId, index) => {
    const last = runs.at(-1);
    if (last?.cardId === cardId) runs[runs.length - 1] = { ...last, count: last.count + 1 };
    else runs.push({ cardId, from: index, count: 1 });
  });
  return runs;
}
