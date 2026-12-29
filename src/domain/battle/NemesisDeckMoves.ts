import { isSpent, printedCard, returnToDeck, type NemesisPlay } from './NemesisPlay';

/*
 * What the players' cards do to the nemesis deck, such as Scrying Bolt or Fate's Edge. The players
 * apply them by hand. Places are indexes: 0 is the next card of the deck.
 */

/** Reveals a card of the deck. The players know it from then on. */
export const showDeckCard = (play: NemesisPlay, index: number): NemesisPlay => ({
  ...play,
  deck: play.deck.map((card, at) => (at === index ? { ...card, seen: true } : card)),
});

/** Moves a card to another place of the deck, face down. Changes nothing when a place does not exist. */
export function moveDeckCard(play: NemesisPlay, from: number, to: number): NemesisPlay {
  const card = play.deck[from];
  if (!card || !(to in play.deck)) return play;
  const others = play.deck.filter((_, at) => at !== from);
  return { ...play, deck: [...others.slice(0, to), card, ...others.slice(to)] };
}

/** Whether a card in play can go back on the deck: not during the nemesis turn, nor once it is spent. */
export const canPutOnDeck = ({ inPlay, turn }: NemesisPlay, index: number): boolean => {
  const card = inPlay[index];
  return card !== undefined && turn === null && !isSpent(card);
};

/** Puts a card in play on top of the deck, as printed: what was counted on it is lost. */
export function putOnDeck(play: NemesisPlay, index: number): NemesisPlay {
  const card = printedCard(play, play.inPlay[index]?.cardId ?? '');
  if (!card || !canPutOnDeck(play, index)) return play;
  const inPlay = play.inPlay.filter((_, at) => at !== index);
  return returnToDeck({ ...play, inPlay }, card, 'top');
}
