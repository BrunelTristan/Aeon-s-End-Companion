import { describe, expect, it } from 'vitest';
import { nemesisCard } from '../../test/catalogFixtures';
import { moveDeckCard, putOnDeck, showDeckCard } from './NemesisDeckMoves';
import {
  awaitsNewCard,
  createNemesisPlay,
  currentTier,
  deckTiers,
  discardTopCard,
  endNemesisTurn,
  nemesisStep,
  resolveNextCard,
  startNemesisTurn,
  type NemesisPlay,
} from './NemesisPlay';

const NUMERALS = { 1: 'I', 2: 'II', 3: 'III' } as const;
const TIERS = [1, 2, 3] as const;

/**
 * The bar as text: "x" for a card in the deck, "o" for a card out of it, and brackets around the
 * tier the game has reached.
 */
const bar = (play: NemesisPlay): string =>
  deckTiers(play)
    .map(({ tier, inDeck }) => {
      const name = tier === currentTier(play) ? `[${NUMERALS[tier]}]` : NUMERALS[tier];
      return `${name} ${inDeck.map((filled) => (filled ? 'x' : 'o')).join('')}`;
    })
    .join(' ');

const minion = (id: string, tier: 1 | 2 | 3) =>
  nemesisCard(id, { type: 'minion', health: 5, tier });

/** Two cards per tier. */
const DECK = TIERS.flatMap((tier) =>
  ['a', 'b'].map((letter) => minion(`${letter}${String(tier)}`, tier)),
);

const lastOnTop = (play: NemesisPlay) => moveDeckCard(play, play.deck.length - 1, 0);

/** A whole nemesis turn, in the steps the players see. */
function* nemesisTurn(start: NemesisPlay): Generator<NemesisPlay> {
  let play = startNemesisTurn(start);
  yield play;
  while (nemesisStep(play)) {
    play = resolveNextCard(play);
    yield play;
  }
  yield endNemesisTurn(play);
}

const afterTurn = (play: NemesisPlay) => [...nemesisTurn(play)].at(-1) ?? play;
const afterTurns = (play: NemesisPlay, turns: number) =>
  Array.from({ length: turns }).reduce<NemesisPlay>(afterTurn, play);

/** The bar now, then after each nemesis turn until the deck is empty. */
function barsToTheEnd(play: NemesisPlay): string[] {
  const bars = [bar(play)];
  while (play.deck.length > 0) {
    play = afterTurn(play);
    bars.push(bar(play));
  }
  return bars;
}

describe('deckTiers', () => {
  it('goes through the tiers in order when nothing moves', () => {
    expect(barsToTheEnd(createNemesisPlay(DECK))).toEqual([
      '[I] xx II xx III xx',
      '[I] ox II xx III xx',
      '[I] oo II xx III xx',
      'I oo [II] ox III xx',
      'I oo [II] oo III xx',
      'I oo II oo [III] ox',
      'I oo II oo [III] oo',
    ]);
  });

  it('has no tier without any card', () => {
    const empty = createNemesisPlay([]);
    expect(currentTier(empty)).toBeNull();
    expect(deckTiers(empty).every(({ inDeck }) => inDeck.length === 0)).toBe(true);
  });

  describe('when the last card of the deck goes on top', () => {
    it.each([
      { moment: 'inside tier I', turns: 1 },
      { moment: 'between tiers I and II', turns: 2 },
      { moment: 'inside tier II', turns: 3 },
      { moment: 'between tiers II and III', turns: 4 },
      { moment: 'inside tier III', turns: 5 },
    ])('changes nothing until it is drawn, $moment', ({ turns }) => {
      const play = afterTurns(createNemesisPlay(DECK), turns);
      expect(bar(lastOnTop(play))).toBe(bar(play));
    });

    it('starts the game with its tier, before the first card', () => {
      expect(barsToTheEnd(lastOnTop(createNemesisPlay(DECK))).slice(0, 3)).toEqual([
        'I xx II xx [III] xx',
        'I xx II xx [III] xo',
        '[I] ox II xx III xo',
      ]);
    });

    it('empties its own place when it is drawn inside tier I, until the end', () => {
      expect(barsToTheEnd(lastOnTop(afterTurns(createNemesisPlay(DECK), 1)))).toEqual([
        '[I] ox II xx III xx',
        'I ox II xx [III] xo',
        '[I] oo II xx III xo',
        'I oo [II] ox III xo',
        'I oo [II] oo III xo',
        'I oo II oo [III] oo',
      ]);
    });

    it('empties its own place when it is drawn inside tier II', () => {
      expect(barsToTheEnd(lastOnTop(afterTurns(createNemesisPlay(DECK), 3)))).toEqual([
        'I oo [II] ox III xx',
        'I oo II ox [III] xo',
        'I oo [II] oo III xo',
        'I oo II oo [III] oo',
      ]);
    });

    it('empties its own place when it is discarded', () => {
      const play = discardTopCard(lastOnTop(afterTurns(createNemesisPlay(DECK), 1)));
      expect(bar(play)).toBe('I ox II xx [III] xo');
      expect(bar(afterTurns(play, 2))).toBe('I oo [II] ox III xo');
    });
  });

  it.each([
    { tier: 'I', index: 0, turns: 3, expected: 'I xo [II] ox III xx' },
    { tier: 'I', index: 0, turns: 5, expected: 'I xo II oo [III] ox' },
    { tier: 'II', index: 2, turns: 3, expected: 'I oo [II] xx III xx' },
    { tier: 'II', index: 2, turns: 5, expected: 'I oo II xo [III] ox' },
    { tier: 'III', index: 4, turns: 5, expected: 'I oo II oo [III] xx' },
  ])(
    'fills the place of a tier $tier card in play put back on top, after $turns turns',
    ({ index, turns, expected }) => {
      const play = putOnDeck(afterTurns(createNemesisPlay(DECK), turns), index);
      expect(bar(play)).toBe(expected);
    },
  );

  it.each([
    { tier: 1, back: '[I] xo II xx III xx', later: 'I xo [II] ox III xx' },
    { tier: 2, back: 'I oo [II] xo III xx', later: 'I oo II xo [III] ox' },
    { tier: 3, back: 'I oo II oo [III] xo', later: 'I oo II oo [III] xo' },
  ] as const)(
    'fills the place of a tier $tier card that goes back to the bottom',
    ({ tier, back, later }) => {
      const hasten = nemesisCard('hasten', { tier, toDeckBottom: 'resolved' });
      const cards = DECK.map((card) => (card.id === `a${String(tier)}` ? hasten : card));
      const play = afterTurns(createNemesisPlay(cards), 2 * tier);
      expect(bar(play)).toBe(back);
      expect(bar(afterTurn(play))).toBe(later);
    },
  );

  /** Every sequence of actions: each place of the bar must follow its own card. */
  it('keeps the place of every card whatever the players do', () => {
    const hasten = nemesisCard('hasten', { tier: 1, toDeckBottom: 'resolved' });
    const scourge = nemesisCard('scourge', {
      type: 'minion',
      health: 2,
      tier: 3,
      toDeckBottom: 'discarded',
    });
    const cards = [minion('a1', 1), hasten, minion('a2', 2), minion('a3', 3), scourge];
    const actions: Readonly<Record<string, (play: NemesisPlay) => Iterable<NemesisPlay>>> = {
      turn: nemesisTurn,
      discard: (play) => [discardTopCard(play)],
      show: (play) => [showDeckCard(play, 0)],
      'last on top': (play) => [lastOnTop(play)],
      'top to bottom': (play) => [moveDeckCard(play, 0, play.deck.length - 1)],
      'oldest back on top': (play) => [putOnDeck(play, 0)],
      'newest back on top': (play) => [putOnDeck(play, play.inPlay.length - 1)],
    };
    const wrong: string[] = [];
    let checked = 0;

    const check = (before: NemesisPlay, play: NemesisPlay, path: string): void => {
      checked++;
      const ids = play.deck.map(({ cardId }) => cardId);
      const shown = deckTiers(play).map(({ inDeck }) => inDeck);
      const expected = TIERS.map((tier) =>
        cards.filter((card) => card.tier === tier).map(({ id }) => ids.includes(id)),
      );
      // The card that has just left the deck gives its tier, or the next one that will.
      const [gone] = before.deck.filter(({ cardId }) => !ids.includes(cardId));
      const next = awaitsNewCard(play) ? play.deck[0] : undefined;
      const tier = (next ?? gone)?.tier;
      const known = cards.length === new Set([...ids, ...outOfDeck(play)]).size;
      if (JSON.stringify(shown) !== JSON.stringify(expected) || !known) {
        wrong.push(`${path}: ${bar(play)}`);
      }
      if (tier !== undefined && currentTier(play) !== tier)
        wrong.push(`${path}: tier ${bar(play)}`);
    };
    const outOfDeck = ({ inPlay, discarded }: NemesisPlay) =>
      [...inPlay, ...discarded]
        .map(({ cardId }) => cardId)
        .filter((id) => cards.some((card) => card.id === id));
    const explore = (play: NemesisPlay, path: string, depth: number): void => {
      if (depth === 0) return;
      for (const [name, act] of Object.entries(actions)) {
        let current = play;
        for (const after of act(play)) {
          check(current, after, `${path} > ${name}`);
          current = after;
        }
        // An action without effect leads nowhere new.
        if (current !== play) explore(current, `${path} > ${name}`, depth - 1);
      }
    };
    explore(createNemesisPlay(cards), 'start', 5);

    expect(checked).toBeGreaterThan(5_000);
    expect(wrong.slice(0, 5)).toEqual([]);
  });
});
