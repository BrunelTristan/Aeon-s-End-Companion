import { describe, expect, it } from 'vitest';
import { nemesisCard } from '../../test/catalogFixtures';
import {
  activeCard,
  awaitsNewCard,
  changeCounter,
  createNemesisPlay,
  currentCard,
  currentTier,
  deckTiers,
  discardFromPlay,
  discardTopCard,
  EMPTY_DECK_ATTACK,
  endNemesisTurn,
  hasBroughtBack,
  isBroughtBack,
  knowsEveryCard,
  lastDiscarded,
  nemesisStep,
  resolveNextCard,
  returnToPlay,
  startNemesisTurn,
  type NemesisPlay,
} from './NemesisPlay';

const minion = (id: string, health?: number) => nemesisCard(id, { type: 'minion', health });
const power = (id: string, tokens: number) => nemesisCard(id, { type: 'power', power: tokens });
const attack = (id: string) => nemesisCard(id, { type: 'attack' });

const ids = ({ inPlay }: NemesisPlay) => inPlay.map(({ cardId }) => cardId);
const discarded = (play: NemesisPlay) => play.discarded.map(({ cardId }) => cardId);
const current = (play: NemesisPlay) => play.inPlay[currentCard(play) ?? -1]?.cardId;

/** Plays nemesis turns, resolving everything, until this many cards were drawn. */
function afterTurns(cards: Parameters<typeof createNemesisPlay>[0], turns: number): NemesisPlay {
  let play = createNemesisPlay(cards);
  for (let turn = 0; turn < turns; turn++) {
    play = startNemesisTurn(play);
    while (nemesisStep(play)) play = resolveNextCard(play);
    play = endNemesisTurn(play);
  }
  return play;
}

describe('NemesisPlay', () => {
  it('reveals the new card at once when no card is in play', () => {
    const play = startNemesisTurn(createNemesisPlay([minion('haze', 5), attack('skewer')]));
    expect(ids(play)).toEqual(['haze']);
    expect(current(play)).toBe('haze');
    expect(awaitsNewCard(play)).toBe(false);
    expect(nemesisStep(play)).toBeNull();
  });

  it('goes through the cards in play from the oldest, then reveals the new one', () => {
    let play = startNemesisTurn(
      afterTurns([minion('haze', 5), power('sky', 3), attack('skewer')], 2),
    );
    expect(current(play)).toBe('haze');
    expect(awaitsNewCard(play)).toBe(true);
    expect(nemesisStep(play)).toEqual({ position: 1, total: 3, next: 'card' });

    play = resolveNextCard(play);
    expect(current(play)).toBe('sky');
    expect(ids(play)).toEqual(['haze', 'sky']);
    expect(nemesisStep(play)).toEqual({ position: 2, total: 3, next: 'reveal' });

    play = resolveNextCard(play);
    expect(current(play)).toBe('skewer');
    expect(awaitsNewCard(play)).toBe(false);
    expect(nemesisStep(play)).toBeNull();
    expect(resolveNextCard(play)).toBe(play);
  });

  it('has no active card when the new card is a minion, until the next nemesis turn', () => {
    const revealed = startNemesisTurn(createNemesisPlay([minion('haze', 5), attack('skewer')]));
    expect(currentCard(revealed)).toBe(0);
    expect(activeCard(revealed)).toBeNull();
    const next = startNemesisTurn(revealed);
    expect(activeCard(next)).toBe(0);
    expect(activeCard(resolveNextCard(next))).toBe(1);
  });

  it('removes a token from a power when its turn comes, not when it is revealed', () => {
    const play = afterTurns([power('sky', 2), attack('skewer')], 1);
    expect(play.inPlay[0]?.tokens).toBe(2);
    expect(startNemesisTurn(play).inPlay[0]?.tokens).toBe(1);
  });

  it('keeps a power at 0 in view until it is resolved, then discards it', () => {
    let play = startNemesisTurn(
      afterTurns([power('ray', 1), minion('haze', 5), attack('skewer')], 1),
    );
    expect(play.inPlay[0]?.tokens).toBe(0);
    expect(current(play)).toBe('ray');
    play = resolveNextCard(play);
    expect(ids(play)).toEqual(['haze']);
    expect(current(play)).toBe('haze');
  });

  it('keeps counting the cards that left play in the turn', () => {
    const play = startNemesisTurn({
      ...afterTurns([power('ray', 1), attack('skewer')], 1),
      inPlay: createNemesisPlay([power('ray', 1), minion('haze', 5)]).deck,
    });
    expect(nemesisStep(play)).toMatchObject({ position: 1, total: 3 });
    expect(nemesisStep(resolveNextCard(play))).toMatchObject({ position: 2, total: 3 });
  });

  it('skips a minion that died during the turn', () => {
    const start = startNemesisTurn({
      ...createNemesisPlay([attack('skewer')]),
      inPlay: createNemesisPlay([minion('a', 3), minion('b', 1), minion('c', 2)]).deck,
    });
    const play = resolveNextCard(changeCounter(start, 1, 'life', -1));
    expect(ids(play)).toEqual(['a', 'c']);
    expect(current(play)).toBe('c');
  });

  it('goes on to the right card when the current minion or an earlier one dies', () => {
    const start = startNemesisTurn({
      ...createNemesisPlay([attack('skewer')]),
      inPlay: createNemesisPlay([minion('a', 1), minion('b', 1), minion('c', 2)]).deck,
    });
    let play = resolveNextCard(start);
    play = changeCounter(changeCounter(play, 0, 'life', -1), 1, 'life', -1);
    play = resolveNextCard(play);
    expect(ids(play)).toEqual(['c']);
    expect(current(play)).toBe('c');
  });

  it('attacks after the cards in play, on every turn, once the deck is empty', () => {
    let play = afterTurns([minion('haze', 5)], 1);
    for (let turn = 0; turn < 2; turn++) {
      play = startNemesisTurn(play);
      expect(current(play)).toBe('haze');
      expect(nemesisStep(play)).toEqual({ position: 1, total: 2, next: 'reveal' });
      play = resolveNextCard(play);
      expect(play.inPlay[currentCard(play) ?? -1]).toBe(EMPTY_DECK_ATTACK);
      expect(nemesisStep(play)).toBeNull();
      play = endNemesisTurn(play);
      expect(ids(play)).toEqual(['haze']);
    }
  });

  it('attacks at once when the deck is empty and no card is in play', () => {
    const play = startNemesisTurn(createNemesisPlay([]));
    expect(play.inPlay).toEqual([EMPTY_DECK_ATTACK]);
    expect(currentCard(play)).toBe(0);
    expect(nemesisStep(play)).toBeNull();
  });

  it('resolves a last power before the attack of an empty deck', () => {
    const play = startNemesisTurn(afterTurns([power('ray', 1)], 1));
    expect(nemesisStep(play)).toEqual({ position: 1, total: 2, next: 'reveal' });
    expect(resolveNextCard(play).inPlay).toEqual([EMPTY_DECK_ATTACK]);
  });

  it('discards attacks and dead minions when the turn ends', () => {
    const play = startNemesisTurn({
      ...createNemesisPlay([attack('skewer')]),
      inPlay: createNemesisPlay([minion('haze', 1), minion('mite', 2)]).deck,
    });
    const last = changeCounter(resolveNextCard(resolveNextCard(play)), 0, 'life', -1);
    expect(ids(last)).toEqual(['haze', 'mite', 'skewer']);
    expect(ids(endNemesisTurn(last))).toEqual(['mite']);
  });

  it('discards a card only outside the nemesis turn', () => {
    const play = afterTurns([power('sky', 3), minion('haze', 5)], 2);
    expect(ids(discardFromPlay(play, 0))).toEqual(['haze']);
    const during = startNemesisTurn(play);
    expect(discardFromPlay(during, 0)).toBe(during);
  });

  it('keeps every card that leaves play in the discard pile, the most recent one last', () => {
    let play = afterTurns([power('ray', 1), minion('haze', 5), attack('skewer')], 2);
    expect(discarded(play)).toEqual(['ray']);
    play = endNemesisTurn(resolveNextCard(startNemesisTurn(play)));
    expect(discarded(play)).toEqual(['ray', 'skewer']);
    play = discardFromPlay(play, 0);
    expect(discarded(play)).toEqual(['ray', 'skewer', 'haze']);
    expect(ids(play)).toEqual([]);
  });

  it('does not discard the attack of an empty deck, which is not a card', () => {
    const play = endNemesisTurn(startNemesisTurn(createNemesisPlay([])));
    expect(discarded(play)).toEqual([]);
  });

  it('discards the top card of the deck without playing it', () => {
    const cards = [attack('skewer'), nemesisCard('topple', { tier: 3 })];
    const play = discardTopCard(startNemesisTurn(createNemesisPlay(cards)));
    expect(ids(play)).toEqual(['skewer']);
    expect(discarded(play)).toEqual(['topple']);
    expect(play.deck).toEqual([]);
    expect(currentTier(play)).toBe(3);
    expect(discardTopCard(play)).toBe(play);
  });

  it('puts a discarded minion back into play with its starting life and shields', () => {
    const ogre = nemesisCard('ogre', { type: 'minion', health: 3, shield: 2 });
    let play = afterTurns([ogre, attack('awaken')], 1);
    play = changeCounter(changeCounter(play, 0, 'shield', -2), 0, 'life', -3);
    play = startNemesisTurn(play);
    expect(current(play)).toBe('awaken');

    play = returnToPlay(play, 0);
    expect(ids(play)).toEqual(['awaken', 'ogre']);
    expect(play.inPlay[1]).toMatchObject({ life: 3, shield: 2 });
    expect(discarded(play)).toEqual([]);
    // The card being resolved stays the current one, and the turn can end.
    expect(current(play)).toBe('awaken');
    expect(nemesisStep(play)).toBeNull();
    expect(ids(endNemesisTurn(play))).toEqual(['ogre']);
  });

  it('resolves an attack brought back by the new card before the turn can end', () => {
    let play = afterTurns([attack('skewer'), attack('engulf')], 1);
    play = returnToPlay(startNemesisTurn(play), 0);
    expect(ids(play)).toEqual(['engulf', 'skewer']);
    expect(current(play)).toBe('engulf');
    expect(nemesisStep(play)).toEqual({ position: 1, total: 2, next: 'card' });

    play = resolveNextCard(play);
    expect(current(play)).toBe('skewer');
    expect(activeCard(play)).toBe(1);
    expect(nemesisStep(play)).toBeNull();
    play = endNemesisTurn(play);
    expect(ids(play)).toEqual([]);
    expect(discarded(play)).toEqual(['engulf', 'skewer']);
  });

  it('resolves an attack brought back earlier in the turn, then reveals the new card', () => {
    let play = afterTurns([attack('skewer'), power('ray', 1), attack('topple')], 2);
    play = returnToPlay(startNemesisTurn(play), 0);
    expect(nemesisStep(play)).toEqual({ position: 1, total: 3, next: 'card' });
    play = resolveNextCard(play);
    expect(current(play)).toBe('skewer');
    expect(nemesisStep(play)).toEqual({ position: 2, total: 3, next: 'reveal' });
    expect(current(resolveNextCard(play))).toBe('topple');
  });

  it('skips a minion or a power brought back, until the next nemesis turn', () => {
    const cards = [power('ray', 1), minion('haze', 5), power('sky', 2), attack('topple')];
    let play = createNemesisPlay(cards);
    play = endNemesisTurn(startNemesisTurn(play));
    play = startNemesisTurn(discardTopCard(discardTopCard(play)));
    play = returnToPlay(returnToPlay(play, 0), 0);
    expect(ids(play)).toEqual(['ray', 'haze', 'sky']);
    expect(nemesisStep(play)).toEqual({ position: 1, total: 2, next: 'reveal' });

    play = resolveNextCard(play);
    expect(current(play)).toBe('topple');
    expect(play.inPlay[1]?.tokens).toBe(2);
    expect(nemesisStep(play)).toBeNull();

    play = startNemesisTurn(endNemesisTurn(play));
    expect(current(play)).toBe('haze');
    expect(activeCard(play)).toBe(0);
    play = resolveNextCard(play);
    expect(current(play)).toBe('sky');
    expect(play.inPlay[1]?.tokens).toBe(1);
  });

  it('finds the most recent discarded card of a type', () => {
    let play = createNemesisPlay([minion('haze', 5), attack('skewer'), minion('mite', 2)]);
    expect(lastDiscarded(play, 'minion')).toBeNull();
    play = discardTopCard(discardTopCard(discardTopCard(play)));
    expect(lastDiscarded(play, 'minion')).toBe(2);
    expect(lastDiscarded(play, 'attack')).toBe(1);
    expect(lastDiscarded(play, 'power')).toBeNull();
  });

  it('knows which cards came back during the nemesis turn, and by which card', () => {
    const before = discardTopCard(createNemesisPlay([minion('haze', 5), attack('awaken')]));
    expect(isBroughtBack(returnToPlay(before, 0), 0)).toBe(false);
    expect(hasBroughtBack(startNemesisTurn(before))).toBe(false);
    const play = returnToPlay(startNemesisTurn(before), 0);
    expect(hasBroughtBack(play)).toBe(true);
    expect(play.inPlay.map((_, index) => isBroughtBack(play, index))).toEqual([false, true]);
  });

  it('has nothing to put back at a place without a card', () => {
    const play = createNemesisPlay([attack('skewer')]);
    expect(returnToPlay(play, 0)).toBe(play);
  });

  it('counts life, shields and tokens, never below 0', () => {
    const shielded = nemesisCard('ogre', { type: 'minion', health: 1, shield: 4 });
    const play = afterTurns([shielded], 1);
    expect(changeCounter(play, 0, 'shield', -1).inPlay[0]).toMatchObject({ life: 1, shield: 3 });
    expect(changeCounter(play, 0, 'life', -9).inPlay[0]?.life).toBe(0);
  });

  it('waits for the life of a minion whose text sets it', () => {
    const play = afterTurns([minion('maggot-engine')], 1);
    expect(play.inPlay[0]?.life).toBeNull();
    expect(changeCounter(play, 0, 'life', -1).inPlay[0]?.life).toBeNull();
    expect(changeCounter(play, 0, 'life', 1).inPlay[0]?.life).toBe(1);
  });

  it('says when the catalogue no longer has a card of the game', () => {
    const cards = [minion('haze', 5), attack('skewer')];
    const play = afterTurns(cards, 1);
    expect(knowsEveryCard(play, cards)).toBe(true);
    expect(knowsEveryCard(play, cards.slice(1))).toBe(false);
    expect(knowsEveryCard(play, cards.slice(0, 1))).toBe(false);
    expect(knowsEveryCard(startNemesisTurn(createNemesisPlay([])), cards)).toBe(true);
  });

  it('knows how much of each tier is left in the deck', () => {
    const cards = ([1, 1, 2, 3, 3] as const).map((tier, n) =>
      nemesisCard(`card-${String(n)}`, { tier }),
    );
    const left = (turns: number) => deckTiers(afterTurns(cards, turns)).map((tier) => tier.left);
    expect(deckTiers(createNemesisPlay(cards))).toEqual([
      { tier: 1, total: 2, left: 2 },
      { tier: 2, total: 1, left: 1 },
      { tier: 3, total: 2, left: 2 },
    ]);
    expect(left(1)).toEqual([1, 1, 2]);
    expect(left(3)).toEqual([0, 0, 2]);
    expect(left(6)).toEqual([0, 0, 0]);
    expect(deckTiers(afterTurns(cards, 6)).map(({ total }) => total)).toEqual([2, 1, 2]);
  });

  it('changes tier in the turn that draws the first card of the next one, not before', () => {
    let play = createNemesisPlay([
      nemesisCard('haze', { type: 'minion', health: 5, tier: 1 }),
      nemesisCard('skewer', { tier: 2 }),
    ]);
    expect(currentTier(play)).toBe(1);
    play = startNemesisTurn(play);
    expect(current(play)).toBe('haze');
    expect(currentTier(play)).toBe(1);
    play = endNemesisTurn(play);
    expect(currentTier(play)).toBe(1);

    play = startNemesisTurn(play);
    expect(awaitsNewCard(play)).toBe(true);
    expect(currentTier(play)).toBe(2);
    play = endNemesisTurn(resolveNextCard(play));
    expect(currentTier(play)).toBe(2);
    expect(currentTier(startNemesisTurn(play))).toBe(2);
    expect(currentTier(createNemesisPlay([]))).toBeNull();
  });

  it('refuses a card that does not go in a nemesis deck', () => {
    expect(() => createNemesisPlay([nemesisCard('strike', { type: 'strike', tier: 0 })])).toThrow(
      RangeError,
    );
  });
});
