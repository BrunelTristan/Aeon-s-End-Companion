import { describe, expect, it } from 'vitest';
import { nemesisCard } from '../../test/catalogFixtures';
import { canPutOnDeck, moveDeckCard, putOnDeck, showDeckCard } from './NemesisDeckMoves';
import {
  changeCounter,
  createNemesisPlay,
  discardTopCard,
  endNemesisTurn,
  startNemesisTurn,
  type NemesisPlay,
} from './NemesisPlay';

const HAZE = nemesisCard('haze', { type: 'minion', health: 5, shield: 1 });
const CARDS = [HAZE, ...['skewer', 'smite', 'topple'].map((id) => nemesisCard(id))];
const ids = ({ deck }: NemesisPlay) => deck.map(({ cardId }) => cardId);
const seen = ({ deck }: NemesisPlay) => deck.flatMap((card) => (card.seen ? [card.cardId] : []));

describe('NemesisDeckMoves', () => {
  it('shows a card, which stays known when it moves', () => {
    const play = moveDeckCard(showDeckCard(createNemesisPlay(CARDS), 0), 0, 1);
    expect(ids(play)).toEqual(['skewer', 'haze', 'smite', 'topple']);
    expect(seen(play)).toEqual(['haze']);
  });

  it('forgets that a card was seen once it leaves the deck', () => {
    const play = showDeckCard(createNemesisPlay(CARDS), 0);
    expect(discardTopCard(play).discarded[0]).not.toHaveProperty('seen');
  });

  it('keeps the order of the bottom two cards when both go on top, face down', () => {
    const last = CARDS.length - 1;
    const play = moveDeckCard(moveDeckCard(createNemesisPlay(CARDS), last, 0), last, 0);
    expect(ids(play)).toEqual(['smite', 'topple', 'haze', 'skewer']);
    expect(seen(play)).toEqual([]);
  });

  it('changes nothing when a place does not exist', () => {
    const play = createNemesisPlay(CARDS);
    expect(moveDeckCard(play, 9, 0)).toBe(play);
    expect(moveDeckCard(play, 0, 9)).toBe(play);
    expect(putOnDeck(play, 0)).toBe(play);
  });

  it('puts a card in play on top of the deck, as printed', () => {
    const inPlay = endNemesisTurn(startNemesisTurn(createNemesisPlay(CARDS)));
    const play = putOnDeck(changeCounter(inPlay, 0, 'life', -3), 0);
    expect(play.inPlay).toEqual([]);
    expect(ids(play)).toEqual(['haze', 'skewer', 'smite', 'topple']);
    expect(play.deck[0]).toMatchObject({ life: 5, shield: 1, seen: true });
  });

  it('leaves a card in play during the nemesis turn, or once it is spent', () => {
    const turn = startNemesisTurn(createNemesisPlay(CARDS));
    expect(canPutOnDeck(turn, 0)).toBe(false);
    expect(putOnDeck(turn, 0)).toBe(turn);
    const dead = changeCounter(endNemesisTurn(turn), 0, 'life', -5);
    expect(putOnDeck(dead, 0)).toBe(dead);
  });
});
