import { describe, expect, it } from 'vitest';
import {
  activatePower,
  changeBattleCard,
  changeCharges,
  changeLife,
  changeMarketPile,
  changeNemesisTokens,
  discardBattleCard,
  discardTopBattleCard,
  drawBattleTurn,
  moveBattleMageCard,
  prepBattleSpell,
  putBattleCardOnDeck,
  removeExtraPileCard,
  readyBattleNextCards,
  resolveBattleCard,
  returnBattleCard,
  showBattleCard,
  startBattle,
  type Battle,
} from '@domain/battle/Battle';
import type { BattleAction } from '@domain/battle/BattleAction';
import type { BreachAction } from '@domain/battle/Breach';
import { resolveSideBoard } from '@domain/battle/SideBoard';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import type { GameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import type { TurnOrder } from '@domain/turn-order/TurnOrder';
import { en } from '@presentation/i18n/en';
import {
  card,
  constantRandom,
  huskTrack,
  mage,
  nemesis,
  nemesisCard,
} from '../../../test/catalogFixtures';
import { describeAction } from './describeAction';

const random = constantRandom(0);
const cards = [
  nemesisCard('Drone', { type: 'minion', health: 5 }),
  nemesisCard('Skewer'),
  nemesisCard('Cleave'),
];
const setup: GameSetup = {
  choices: DEFAULT_SETUP_CHOICES,
  nemesis: { ...nemesis('Rageborne', 3), token: { name: { en: 'Fury' }, start: 5 } },
  mages: [mage('Brama'), mage('Xaxos')],
  market: [{ slot: { type: 'gem', cost: { kind: 'any' } }, card: card('Jade', 'gem', 2) }],
};
const turnOrder: TurnOrder = {
  deck: [{ kind: 'nemesis' }, { kind: 'player', seat: 1 }],
  drawn: [{ kind: 'player', seat: 0 }],
};
const start: Battle = { ...startBattle(setup, random, cards), turnOrder };
/** Its turn revealed the minion. */
const nemesisTurn = drawBattleTurn(start, random);
/** The minion is in play, and a player has the turn. */
const later = drawBattleTurn(nemesisTurn, random);

const say = (
  action: BattleAction,
  change: (battle: Battle) => Battle,
  before = start,
  of = setup,
) =>
  describeAction({ action, before }, change(before), {
    setup: of,
    t: en,
    localize: (text) => text.en,
    findCard: (id) => cards.find((found) => found.id === id),
    findPlayerCard: (id) => ({ ...card(id, 'gem', 0), name: { en: `the ${id}` } }),
  });
/** For the actions whose words do not depend on what they change. */
const same = (battle: Battle) => battle;

describe('describeAction', () => {
  it('says what happens to the extra pile', () => {
    const rule = { type: 'devoured', startsWith: 'gem', emptyDamage: 2 } as const;
    const before: Battle = { ...start, extraPile: { rule, cards: ['Opal'], missing: [] } };
    const put = { index: 0, cardId: 'Jade', end: 'last' } as const;
    expect(say({ kind: 'putOnExtraPile', ...put }, same, before)).toBe('the Jade is devoured');
    expect(say({ kind: 'sufferEmptyMarketPile', index: 0 }, same, before)).toBe(
      'Gravehold suffers 2 damage',
    );
    expect(
      say({ kind: 'count', counter: { of: 'extraPile' } }, removeExtraPileCard, before),
    ).toMatch(/Devoured pile/);
  });

  it.each([
    [4, 'Brama gains 4 life'],
    [1, 'Brama gains 1 life'],
    [-2, 'Brama loses 2 life'],
  ])('says how much life a mage gained or lost (%i)', (change, text) => {
    const target = { kind: 'mage', seat: 0 } as const;
    const hurt = changeLife(start, target, -5);
    const action = { kind: 'count', counter: { of: 'life', target } } as const;
    expect(say(action, (battle) => changeLife(battle, target, change), hurt)).toBe(text);
  });

  it('names the nemesis and Gravehold', () => {
    const lose = (kind: 'nemesis' | 'gravehold') =>
      say({ kind: 'count', counter: { of: 'life', target: { kind } } }, (battle) =>
        changeLife(battle, { kind }, -12),
      );
    expect(lose('nemesis')).toBe('Rageborne loses 12 life');
    expect(lose('gravehold')).toBe('Gravehold loses 12 life');
  });

  it('counts charges, market cards and nemesis tokens', () => {
    const charges = (change: number) =>
      say({ kind: 'count', counter: { of: 'charges', seat: 1 } }, (battle) =>
        changeCharges(battle, 1, change),
      );
    expect(charges(1)).toBe('Xaxos gains 1 charge');
    expect(charges(2)).toBe('Xaxos gains 2 charges');
    expect(
      say({ kind: 'count', counter: { of: 'pileCards', index: 0 } }, (battle) =>
        changeMarketPile(battle, 0, -1),
      ),
    ).toBe('Jade: 1 card removed');
    const fewer = (battle: Battle) => changeNemesisTokens(battle, -3);
    const text = 'Fury: 3 removed';
    expect(say({ kind: 'count', counter: { of: 'nemesisTokens' } }, fewer)).toBe(text);
    expect(say({ kind: 'loseSideCardTokens' }, fewer)).toBe(text);
  });

  it.each([
    [5, 'Husks: 2 added'],
    [8, 'Gravehold suffers 5 damage'],
    [11, 'Husks: 1 removed'],
  ])('says what a line of the side board did (%i husks)', (nemesisTokens, text) => {
    const queen: GameSetup = {
      ...setup,
      nemesis: {
        ...nemesis('Queen', 3),
        token: { name: { en: 'Husks' }, start: 2, max: 15 },
        sideBoard: huskTrack,
      },
    };
    const resolve = (battle: Battle) => resolveSideBoard(battle, huskTrack);
    expect(say({ kind: 'resolveSideBoard' }, resolve, { ...start, nemesisTokens }, queen)).toBe(
      text,
    );
  });

  it.each<[CardCounter, number, string]>([
    ['life', -2, 'Drone loses 2 life'],
    ['shield', 1, 'Drone gains 1 shield'],
    ['tokens', 2, 'Drone gains 2 power tokens'],
  ])('counts the %s of a nemesis card', (counter, change, text) => {
    const action = { kind: 'count', counter: { of: 'card', index: 0, counter } } as const;
    const apply = (battle: Battle) => changeBattleCard(battle, 0, counter, change, random);
    expect(say(action, apply, later)).toBe(text);
  });

  it.each<[BreachAction, string]>([
    ['focus', 'Xaxos focuses breach III'],
    ['open', 'Xaxos opens breach III'],
    ['destroy', 'Breach III of Xaxos is destroyed'],
  ])('names the breach (%s)', (action, text) => {
    expect(say({ kind: 'changeBreach', seat: 1, index: 2, action }, same)).toBe(text);
  });

  it('names the power, and who plays after a wild card', () => {
    const power = say({ kind: 'activatePower', seat: 0 }, (battle) => activatePower(battle, 0));
    expect(power).toBe('Brama activates Brama ability');
    expect(say({ kind: 'choosePlayer', seat: 1 }, same)).toBe('Wild card: Xaxos plays');
  });

  it.each<[BattleAction, string]>([
    [{ kind: 'showTurnCards', which: 1 }, 'Turn order card shown (Player 2)'],
    [{ kind: 'showTurnCards', which: 'all' }, 'All the turn order cards shown'],
    [{ kind: 'moveTurnCard' }, 'Turn order card moved'],
    [{ kind: 'discardTurnCard', index: 0 }, 'Turn order card discarded (Nemesis)'],
    [
      { kind: 'returnTurnCard', index: 0, place: 'bottom' },
      'Turn order card put at the bottom (Player 1)',
    ],
  ])('names the turn order card, unless it is face down (%o)', (action, text) => {
    expect(say(action, same)).toBe(text);
  });

  it('names the turn drawn, then each card of the nemesis turn', () => {
    expect(say({ kind: 'drawTurn' }, (battle) => drawBattleTurn(battle, random))).toBe(
      'Turn drawn (Nemesis)',
    );
    const again = drawBattleTurn(
      { ...later, turnOrder: { ...later.turnOrder, deck: [{ kind: 'nemesis' }] } },
      random,
    );
    const next = (battle: Battle) => resolveBattleCard(battle, random);
    expect(say({ kind: 'nextCard' }, next, again)).toBe('Next nemesis card (Skewer)');
    const { nemesisCards } = again;
    const empty = { ...again, nemesisCards: nemesisCards && { ...nemesisCards, deck: [] } };
    expect(say({ kind: 'nextCard' }, next, empty)).toBe('Next nemesis card (Empty nemesis deck)');
  });

  it('names the nemesis card that was moved, unless it is face down', () => {
    expect(
      say(
        { kind: 'discardCard', index: 0 },
        (battle) => discardBattleCard(battle, 0, random),
        later,
      ),
    ).toBe('Nemesis card discarded (Drone)');
    expect(say({ kind: 'discardTopCard' }, discardTopBattleCard)).toBe(
      'Nemesis card discarded (Drone)',
    );
    expect(
      say(
        { kind: 'returnCard', index: 0 },
        (battle) => returnBattleCard(battle, 0, random),
        discardTopBattleCard(start),
      ),
    ).toBe('Nemesis card put back into play (Drone)');
    expect(say({ kind: 'showDeckCard', index: 1 }, (battle) => showBattleCard(battle, 1))).toBe(
      'Nemesis card shown (Skewer)',
    );
    expect(say({ kind: 'moveDeckCard' }, same)).toBe('Nemesis card moved');
    expect(
      say({ kind: 'putOnDeck', index: 0 }, (battle) => putBattleCardOnDeck(battle, 0), later),
    ).toBe('Nemesis card put on top of the deck (Drone)');
  });

  it('says which card a mage played, and never which one they draw', () => {
    const discard = { kind: 'moveMageCard', seat: 0, move: 'discard', index: 0 } as const;
    expect(say(discard, same)).toBe('Brama discards the Crystal');
    const discarded = moveBattleMageCard(start, 0, 'discard', 0);
    expect(say({ ...discard, move: 'takeBack' }, same, discarded)).toBe(
      'Brama takes the Crystal back in hand',
    );
    expect(say({ ...discard, move: 'discardFromDeck' }, same)).toBe(
      `Brama discards the ${String(start.mages[0]?.cards.deck[0])} from the deck`,
    );
    const lookAtAll = (battle: Battle) => readyBattleNextCards(battle, [0, 1], 6);
    expect(say({ kind: 'lookAtDecks' }, lookAtAll, discarded)).toBe(
      'Discard pile turned over (Brama)',
    );
    expect(say({ kind: 'prepSpell', seat: 1, index: 4, breaches: [2] }, same)).toBe(
      'Xaxos preps the Spark to breach III',
    );
    expect(say({ kind: 'prepSpell', seat: 1, index: 4, breaches: [2, 3] }, same)).toBe(
      'Xaxos preps the Spark to breaches III and IV',
    );
    const prepped = prepBattleSpell(start, 1, 4, [2]);
    expect(say({ kind: 'castSpell', seat: 1, index: 0 }, same, prepped)).toBe(
      'Xaxos casts the Spark',
    );
    const destroy = { kind: 'destroyMageCard', seat: 0, index: 0 } as const;
    expect(say({ ...destroy, from: 'hand' }, same)).toBe('Brama destroys the Crystal');
    expect(say({ ...destroy, from: 'deck' }, same)).toBe(
      `Brama destroys the ${String(start.mages[0]?.cards.deck[0])}`,
    );
    expect(say({ ...destroy, from: 'hand', toSeat: 1 }, same)).toBe(
      'Brama destroys the Crystal, now in the discard pile of Xaxos',
    );
    const gain = { kind: 'gainCard', seat: 0, index: 0, cardId: 'Jade' } as const;
    expect(say({ ...gain, place: 'discarded' }, same)).toBe('Brama gains the Jade');
    expect(say({ ...gain, place: 'deck' }, same)).toBe('Brama gains the Jade, on top of the deck');
    expect(say({ ...gain, place: 'hand' }, same)).toBe('Brama gains the Jade in hand');
    expect(say({ kind: 'drawMageCard', seat: 0 }, same)).toBe('Brama draws a card');
    expect(say({ kind: 'refillHand', seat: 1 }, same)).toBe('Xaxos refills their hand');
    expect(say({ kind: 'shuffleMageDeck', seat: 0 }, same)).toBe(
      'Brama shuffles their discard pile into their deck',
    );
  });
});
