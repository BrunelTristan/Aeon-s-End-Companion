import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { Collection } from '@domain/collection/Collection';
import type { Battle } from '@domain/battle/Battle';
import { createNemesisPlay, startNemesisTurn } from '@domain/battle/NemesisPlay';
import type { Nemesis } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import {
  basicNemesisCards,
  corruptionRule,
  huskTrack,
  nemesis,
  nemesisCard,
  testCatalog,
} from '../../test/catalogFixtures';
import { createTestDependencies } from '../../test/testDependencies';

async function startedGame(
  nemesisCards?: readonly NemesisCard[],
  rageborne: Nemesis = nemesis('rageborne', 3),
) {
  const { dependencies } = createTestDependencies({
    collection: Collection.of(['aeons-end']),
    catalog: testCatalog({
      nemeses: [rageborne],
      ...(nemesisCards && { nemesisCards }),
    }),
  });
  const setup = await dependencies.drawGameSetup.execute(DEFAULT_SETUP_CHOICES);
  if (!setup.ok) throw new Error('Draw failed');
  const battle = await dependencies.startGame.execute(setup.value);
  return { dependencies, setup: setup.value, battle };
}

describe('battle use cases', () => {
  it('starts the drawn game', async () => {
    const { setup, battle } = await startedGame();
    expect(battle.nemesisLife).toBe(setup.nemesis.health);
    expect(battle.mages).toHaveLength(setup.mages.length);
  });

  it('undoes the last action, until there is nothing left to undo', async () => {
    const { dependencies, battle } = await startedGame();
    const undone = dependencies.undoAction.execute([
      { action: { kind: 'drawTurn' }, before: battle },
    ]);
    expect(undone).toEqual({ battle, history: [] });
    expect(dependencies.undoAction.execute([])).toBeNull();
  });

  it('builds the nemesis deck from its own cards and the owned basic cards', async () => {
    const { battle } = await startedGame([
      ...basicNemesisCards(),
      nemesisCard('not-owned', { expansionId: 'the-void' }),
      nemesisCard('cleave', { nemesisId: 'rageborne' }),
      nemesisCard('other', { nemesisId: 'crooked-mask' }),
    ]);
    const ids = battle.nemesisCards?.deck.map(({ cardId }) => cardId);
    expect(ids).toHaveLength(3 + 5 + 7 + 1);
    expect(ids).toContain('cleave');
    expect(ids).not.toContain('other');
    expect(ids).not.toContain('not-owned');
  });

  it('leaves the nemesis deck to the players without enough basic cards', async () => {
    const { battle } = await startedGame([nemesisCard('cleave', { nemesisId: 'rageborne' })]);
    expect(battle.nemesisCards).toBeNull();
  });

  it('leaves the two decks of a double nemesis to the players', async () => {
    const { battle } = await startedGame([
      ...basicNemesisCards(),
      nemesisCard('villager', { nemesisId: 'rageborne', half: 'myth' }),
      nemesisCard('spore', { nemesisId: 'rageborne', half: 'bone' }),
    ]);
    expect(battle.nemesisCards).toBeNull();
  });

  it('takes a card from a market pile', async () => {
    const { dependencies, battle } = await startedGame();
    const [pile] = dependencies.changeMarketPile.execute(battle, 0, -1).market;
    expect(pile).toEqual({ count: 6, max: 7 });
  });

  it('resolves, changes and discards nemesis cards', async () => {
    const { dependencies, battle } = await startedGame();
    const play = createNemesisPlay([
      nemesisCard('haze', { type: 'minion', health: 5 }),
      nemesisCard('sky', { type: 'power', power: 2 }),
    ]);
    const inPlay = { ...battle, nemesisCards: { ...play, deck: [], inPlay: play.deck } };
    const hurt = dependencies.changeNemesisCard.execute(inPlay, 0, 'life', -2);
    expect(hurt.nemesisCards?.inPlay[0]?.life).toBe(3);
    const discarded = dependencies.discardNemesisCard.execute(inPlay, 1);
    expect(discarded.nemesisCards?.inPlay).toHaveLength(1);
    const turn = { ...inPlay, nemesisCards: startNemesisTurn(inPlay.nemesisCards) };
    expect(dependencies.resolveNemesisCard.execute(turn).nemesisCards?.turn?.current).toBe(1);
  });

  it('discards the top card of the nemesis deck, then puts it into play', async () => {
    const { dependencies, battle } = await startedGame();
    const nemesisCards = createNemesisPlay([nemesisCard('haze', { type: 'minion', health: 5 })]);
    const discarded = dependencies.discardTopNemesisCard.execute({ ...battle, nemesisCards });
    expect(discarded.nemesisCards).toMatchObject({ deck: [], discarded: [{ cardId: 'haze' }] });
    const back = dependencies.returnNemesisCard.execute(discarded, 0);
    expect(back.nemesisCards).toMatchObject({ inPlay: [{ cardId: 'haze' }], discarded: [] });
  });

  it('shows and moves cards of the nemesis deck, and puts one in play on top', async () => {
    const { dependencies, battle } = await startedGame();
    const play = createNemesisPlay(['haze', 'skewer', 'topple'].map((id) => nemesisCard(id)));
    const [haze, ...deck] = play.deck;
    const start = { ...battle, nemesisCards: { ...play, deck, inPlay: haze ? [haze] : [] } };
    const shown = dependencies.showNemesisCard.execute(start, 0);
    expect(shown.nemesisCards?.deck[0]).toMatchObject({ cardId: 'skewer', seen: true });
    const moved = dependencies.moveNemesisCard.execute(shown, 1, 0);
    expect(moved.nemesisCards?.deck).toMatchObject([{ cardId: 'topple' }, { cardId: 'skewer' }]);
    const back = dependencies.putNemesisCardOnDeck.execute(moved, 0);
    expect(back.nemesisCards).toMatchObject({ inPlay: [], deck: [{ cardId: 'haze' }, {}, {}] });
  });

  it('draws a turn', async () => {
    const { dependencies, battle } = await startedGame();
    expect(dependencies.drawTurn.execute(battle).turnOrder.drawn).toHaveLength(1);
  });

  it('draws a nemesis turn without its cards when the players use their own', async () => {
    const { dependencies, battle } = await startedGame();
    const nemesisCards = createNemesisPlay([nemesisCard('haze', { type: 'minion', health: 5 })]);
    const turnOrder = { deck: [{ kind: 'nemesis' }] as const, drawn: [] };
    const start = { ...battle, nemesisCards, turnOrder };
    expect(dependencies.drawTurn.execute(start).nemesisCards?.turn).not.toBeNull();
    expect(dependencies.drawTurn.execute(start, true)).toMatchObject({
      nemesisCards,
      turnOrder: { drawn: [{ kind: 'nemesis' }] },
    });
  });

  it('gives the turn of a wild card to a player', async () => {
    const { dependencies, battle } = await startedGame();
    const wild = { ...battle, turnOrder: { deck: [], drawn: [{ kind: 'wild' }] as const } };
    expect(dependencies.choosePlayer.execute(wild, 1).turnOrder.wildSeat).toBe(1);
  });

  it('shows, moves, discards and puts back turn order cards', async () => {
    const { dependencies, battle } = await startedGame();
    const turn = dependencies.drawTurn.execute(battle);
    const [next] = turn.turnOrder.deck;

    const shown = dependencies.showTurnCards.execute(turn, 0);
    expect(shown.turnOrder.deck[0]).toEqual({ ...next, seen: true });
    const moved = dependencies.moveTurnCard.execute(shown, 0, 1);
    expect(moved.turnOrder.deck[1]).toEqual({ ...next, seen: true });
    const discarded = dependencies.discardTurnCard.execute(moved, 1);
    expect(discarded.turnOrder.drawn).toEqual([next, ...turn.turnOrder.drawn]);
    const back = dependencies.returnTurnCard.execute(discarded, 0, 'top');
    expect(back.turnOrder.deck).toEqual(shown.turnOrder.deck);
  });

  it('adds charges, then activates the power', async () => {
    const { dependencies, setup, battle } = await startedGame();
    const needed = setup.mages[0]?.charges ?? 0;
    const full = dependencies.changeCharges.execute(battle, 0, needed);
    expect(full.mages[0]?.charges).toBe(needed);
    expect(dependencies.activatePower.execute(full, 0).mages[0]?.charges).toBe(0);
  });

  it('focuses a breach', async () => {
    const { dependencies, battle } = await startedGame();
    const focused = dependencies.changeBreach.execute(battle, 0, 1, 'focus');
    expect(focused.mages[0]?.breaches[1]?.quarterTurns).toBe(1);
  });

  it('changes the tokens of the nemesis', async () => {
    const { dependencies, battle } = await startedGame(undefined, {
      ...nemesis('rageborne', 3),
      token: { start: 1 },
    });
    expect(dependencies.changeNemesisTokens.execute(battle, 2).nemesisTokens).toBe(3);
  });

  it('starts with the side deck of the nemesis, then draws a side card', async () => {
    const sideCard = (id: string, nemesisId: string) =>
      nemesisCard(id, { type: 'strike', tier: 0, nemesisId });
    const { dependencies, battle } = await startedGame(
      [...basicNemesisCards(), sideCard('raze', 'rageborne'), sideCard('other', 'crooked-mask')],
      {
        ...nemesis('rageborne', 3),
        token: { start: 4 },
        sideDeck: { type: 'strike', from: 4, tokensLost: { normal: 3, expert: 1 } },
      },
    );
    expect(battle.sideDeck?.cards).toEqual(['raze']);

    const turnOrder = { deck: [{ kind: 'nemesis' }] as const, drawn: [] };
    const turn = dependencies.drawTurn.execute({ ...battle, turnOrder });
    const struck = dependencies.resolveNemesisCard.execute(turn);
    expect(struck.sideDeck?.current).toMatchObject({ cardId: 'raze', by: null });
    expect(struck.nemesisTokens).toBe(4);
    expect(dependencies.loseSideCardTokens.execute(struck).nemesisTokens).toBe(1);
  });

  it('starts with the side pile of the nemesis, even without its deck, then gives its cards', async () => {
    const sideCard = (id: string, nemesisId: string) =>
      nemesisCard(id, { type: 'corruption', tier: 0, nemesisId });
    const { dependencies, battle } = await startedGame(
      [sideCard('contagion', 'rageborne'), sideCard('other', 'crooked-mask')],
      { ...nemesis('rageborne', 3), sidePile: corruptionRule },
    );
    expect(battle.nemesisCards).toBeNull();
    expect(battle.sidePile?.cards).toEqual(['contagion']);

    const given = dependencies.gainSideCard.execute(battle, { seat: 1, place: 'shuffled' });
    expect(given.mages[1]?.cards.deck).toContain('contagion');
    expect(dependencies.sufferEmptySidePile.execute(given).graveholdLife).toBe(28);
  });

  it('resolves the current line of the side board of the nemesis', async () => {
    const queen = { ...nemesis('queen', 3), token: { start: 5, max: 15 }, sideBoard: huskTrack };
    const { dependencies, battle } = await startedGame([], queen);
    const resolve = (before: Battle) => dependencies.resolveSideBoard.execute(before, huskTrack);
    expect(resolve(battle).nemesisTokens).toBe(7);
    expect(resolve(resolve(battle)).graveholdLife).toBe(25);
  });

  it('fills the extra pile of the nemesis from the market, then takes its cards back', async () => {
    const rule = { type: 'devoured', startsWith: 'gem', emptyDamage: 2 } as const;
    const game = await startedGame([], {
      ...nemesis('glutton', 3),
      extraPile: { ...rule, moreCards: { normal: 0, expert: 9 } },
    });
    expect(game.battle.extraPile?.rule).toEqual(rule);
    const { dependencies } = game;
    const pile = ['Jade', 'Opal'];
    const battle: Battle = { ...game.battle, extraPile: { rule, cards: pile, missing: [] } };

    const put = { index: 8, cardId: 'Flare', end: 'last' } as const;
    const filled = dependencies.putOnExtraPile.execute(battle, put);
    expect(filled.extraPile?.cards).toEqual(['Flare', ...pile]);
    const action = { kind: 'putOnExtraPile', ...put } as const;
    const moved = dependencies.moveExtraPileCard.execute([{ action, before: battle }], 'first');
    expect(moved?.battle.extraPile?.cards).toEqual([...pile, 'Flare']);

    expect(dependencies.removeExtraPileCard.execute(filled).extraPile?.cards).toEqual(pile);
    const market = battle.market.map((counted) => ({ ...counted, count: 0 }));
    expect(dependencies.sufferEmptyMarketPile.execute({ ...battle, market }, 8).graveholdLife).toBe(
      28,
    );
  });

  it('changes a life total', async () => {
    const { dependencies, battle } = await startedGame();
    expect(dependencies.changeLife.execute(battle, { kind: 'gravehold' }, -2).graveholdLife).toBe(
      28,
    );
  });

  it('gives a card of the market to one mage, until its pile is empty', async () => {
    const { dependencies, battle } = await startedGame();
    const gain = { seat: 1, index: 0, cardId: 'Jade', place: 'discarded' } as const;
    const gained = dependencies.gainCard.execute(battle, gain);
    expect(gained.market[0]?.count).toBe((battle.market[0]?.count ?? 0) - 1);
    expect(gained.market.slice(1)).toEqual(battle.market.slice(1));
    expect(gained.mages[1]?.cards.discarded).toEqual(['Jade']);
    expect(gained.mages[0]).toEqual(battle.mages[0]);

    const history = [{ action: { kind: 'gainCard', ...gain }, before: battle }] as const;
    const moved = dependencies.moveGainedCard.execute(history, 'deck');
    expect(moved?.battle.mages[1]?.cards.deck[0]).toBe('Jade');
    expect(moved?.battle.mages[1]?.cards.discarded).toEqual([]);
    expect(moved?.battle.market).toEqual(gained.market);

    const empty = dependencies.changeMarketPile.execute(battle, 0, -7);
    expect(dependencies.gainCard.execute(empty, gain)).toBe(empty);
  });

  it('looks at the decks of the chosen mages, which only turns over the discard piles needed', async () => {
    const { dependencies, battle } = await startedGame();
    const { lookAtDecks, moveMageCard, refillHand } = dependencies;
    expect(lookAtDecks.execute(battle, [0, 1], 4)).toEqual(battle);

    // Both mages have an empty deck and one discarded card.
    const emptied = [0, 1].reduce((before, seat) => {
      const discarded = [1, 2, 3, 4, 5].reduce(
        (cards) => moveMageCard.execute(cards, seat, 'discard', 0),
        before,
      );
      return moveMageCard.execute(refillHand.execute(discarded, seat), seat, 'discard', 0);
    }, battle);
    expect(emptied.mages[0]?.cards.deck).toEqual([]);

    const looked = lookAtDecks.execute(emptied, [1], 1);
    expect(looked.mages[1]?.cards.deck).toEqual(emptied.mages[1]?.cards.discarded.toReversed());
    expect(looked.mages[1]?.cards.discarded).toEqual([]);
    expect(looked.mages[0]).toEqual(emptied.mages[0]);
  });

  it('moves, destroys, draws and refills the cards of one mage only', async () => {
    const { dependencies, battle } = await startedGame();
    const discarded = dependencies.moveMageCard.execute(battle, 0, 'discard', 0);
    expect(discarded.mages[0]?.cards.hand).toHaveLength(4);
    expect(discarded.mages[0]?.cards.discarded).toEqual(['Crystal']);
    expect(discarded.mages[1]).toEqual(battle.mages[1]);

    const destroyed = dependencies.destroyMageCard.execute(discarded, {
      seat: 0,
      from: 'discarded',
      index: 0,
    });
    expect(destroyed.mages[0]?.cards).toEqual({ ...discarded.mages[0]?.cards, discarded: [] });
    expect(destroyed.mages[1]).toEqual(battle.mages[1]);

    const prepped = dependencies.prepSpell.execute(discarded, 0, 3, [1]);
    expect(prepped.mages[0]?.cards.prepped).toEqual([{ cardId: 'Spark', breaches: [1] }]);
    expect(prepped.mages[1]).toEqual(battle.mages[1]);
    expect(dependencies.drawMageCard.execute(prepped, 0).mages[0]?.cards.hand).toHaveLength(4);
    const full = dependencies.refillHand.execute(prepped, 0);
    expect(full.mages[0]?.cards.hand).toHaveLength(5);
    expect(full.mages[0]?.cards.deck).toHaveLength(3);
    expect(full.mages[1]).toEqual(battle.mages[1]);
  });

  it('shuffles the discard pile of one mage into their deck', async () => {
    const { dependencies, battle } = await startedGame();
    const discarded = dependencies.moveMageCard.execute(battle, 0, 'discard', 0);
    const shuffled = dependencies.shuffleMageDeck.execute(discarded, 0);
    expect(shuffled.mages[0]?.cards).toMatchObject({ deck: { length: 6 }, discarded: [] });
    expect(shuffled.mages[0]?.cards.hand).toEqual(discarded.mages[0]?.cards.hand);
    expect(shuffled.mages[1]).toEqual(battle.mages[1]);
  });

  it('preps several spells to any breach, closed or not, and casts them one by one', async () => {
    const { dependencies, battle } = await startedGame();
    const { prepSpell, castSpell, changeBreach } = dependencies;
    const cardsOf = (after: Battle) => after.mages[0]?.cards;
    const once = prepSpell.execute(battle, 0, 4, [3]);
    const twice = prepSpell.execute(once, 0, 0, [3]);
    const spark = { cardId: 'Spark', breaches: [3] };
    expect(cardsOf(twice)?.prepped).toEqual([spark, { cardId: 'Crystal', breaches: [3] }]);

    const cast = castSpell.execute(twice, 0, 1);
    expect(cardsOf(cast)).toMatchObject({
      prepped: [spark],
      discarded: ['Crystal'],
    });

    const destroyed = changeBreach.execute(twice, 0, 3, 'destroy');
    expect(cardsOf(destroyed)).toMatchObject({
      prepped: [],
      discarded: ['Crystal', 'Spark'],
    });
    expect(prepSpell.execute(destroyed, 0, 0, [3])).toBe(destroyed);
    expect(prepSpell.execute(destroyed, 0, 0, [2, 3])).toBe(destroyed);
    expect(prepSpell.execute(destroyed, 0, 0, [4])).toBe(destroyed);
    expect(cardsOf(changeBreach.execute(twice, 0, 3, 'open'))).toEqual(cardsOf(twice));
  });
});
