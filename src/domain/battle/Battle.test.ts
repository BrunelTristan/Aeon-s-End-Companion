import { describe, expect, it } from 'vitest';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES, withPlayerCount } from '@domain/setup/SetupChoices';
import {
  constantRandom,
  lifelessNemesis,
  nemesisCard,
  testCatalog,
} from '../../test/catalogFixtures';
import {
  activatePower,
  changeBattleCard,
  changeCharges,
  changeLife,
  changeMarketPile,
  changeMageBreach,
  changeNemesisTokens,
  discardBattleCard,
  drawBattleTurn,
  drawTurnWithOwnNemesisCards,
  isPowerReady,
  resolveBattleCard,
  startBattle,
  type Battle,
} from './Battle';
import { isFocusedThisTurn } from './Breach';

const random = constantRandom(0.5);

function drawnFor(playerCount: 1 | 2 | 3 | 4) {
  const drawn = drawGameSetup(
    testCatalog(),
    withPlayerCount(DEFAULT_SETUP_CHOICES, playerCount),
    random,
  );
  if (!drawn.ok) throw new Error('Draw failed');
  return drawn.value;
}

const battleFor = (playerCount: 1 | 2 | 3 | 4) => startBattle(drawnFor(playerCount), random);

describe('Battle', () => {
  it('starts with the official life totals and no charge', () => {
    const battle = battleFor(3);
    expect(battle.graveholdLife).toBe(30);
    expect(battle.nemesisLife).toBe(70);
    expect(battle.mages.map(({ life, charges }) => [life, charges])).toEqual([
      [10, 0],
      [10, 0],
      [10, 0],
    ]);
    expect(battle.mages[0]?.breaches.map((breach) => breach?.opened)).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(battle.turnOrder.deck).toHaveLength(6);
  });

  describe('market piles', () => {
    it('start full: 7 gems, 5 relics or 5 spells', () => {
      const setup = drawnFor(2);
      const sizes = { gem: 7, relic: 5, spell: 5 };
      expect(startBattle(setup, random).market).toEqual(
        setup.market.map(({ card }) => ({ count: sizes[card.type], max: sizes[card.type] })),
      );
    });

    it('go down and up one by one, never below 0 nor above the full pile', () => {
      const battle = battleFor(2);
      const max = battle.market[1]?.max;
      const counts = (after: Battle) => after.market.map(({ count }) => count);
      const bought = changeMarketPile(battle, 1, -1);
      expect(counts(bought)).toEqual(
        counts(battle).map((count, index) => (index === 1 ? count - 1 : count)),
      );
      expect(changeMarketPile(bought, 1, 1).market).toEqual(battle.market);
      expect(changeMarketPile(battle, 1, 1).market[1]?.count).toBe(max);
      expect(changeMarketPile(battle, 1, -99).market[1]).toEqual({ count: 0, max });
    });
  });

  describe('nemesis tokens', () => {
    const withTokens = (start: number) => {
      const setup = drawnFor(2);
      return startBattle({ ...setup, nemesis: { ...setup.nemesis, token: { start } } }, random);
    };

    it('starts with the number of the nemesis, then goes up and down, never below 0', () => {
      const battle = withTokens(1);
      expect(battle.nemesisTokens).toBe(1);
      expect(changeNemesisTokens(battle, 14).nemesisTokens).toBe(15);
      expect(changeNemesisTokens(battle, -3).nemesisTokens).toBe(0);
    });

    it.each([
      [1, 2],
      [3, 1],
      [4, 0],
    ] as const)('starts with the number for %i players', (playerCount, expected) => {
      const setup = drawnFor(playerCount);
      const nemesis = { ...setup.nemesis, token: { start: [2, 2, 1, 0] as const } };
      expect(startBattle({ ...setup, nemesis }, random).nemesisTokens).toBe(expected);
    });

    it('stays within the limits of the nemesis', () => {
      const setup = drawnFor(2);
      const nemesis = { ...setup.nemesis, token: { start: 4, min: 2, max: 8 } };
      const battle = startBattle({ ...setup, nemesis }, random);
      const fewest = changeNemesisTokens(battle, -3);
      const most = changeNemesisTokens(battle, 5);
      expect(fewest.nemesisTokens).toBe(2);
      expect(changeNemesisTokens(fewest, -1).nemesisTokens).toBe(2);
      expect(most.nemesisTokens).toBe(8);
      expect(changeNemesisTokens(most, 1).nemesisTokens).toBe(8);
    });

    it('has none, and never gains any, with a nemesis that collects no token', () => {
      const battle = battleFor(2);
      expect(battle.nemesisTokens).toBeNull();
      expect(changeNemesisTokens(battle, 1)).toBe(battle);
    });
  });

  describe('breaches', () => {
    const turns = (battle: Battle) =>
      battle.mages.map(({ breaches }) => breaches.map((breach) => breach?.quarterTurns));

    it('changes one breach of one mage', () => {
      expect(turns(changeMageBreach(battleFor(2), 1, 2, 'focus'))).toEqual([
        [0, 0, 0, 0],
        [0, 0, 1, 0],
      ]);
    });

    it('starts as on the board of the mage, and leaves out the breaches they do not have', () => {
      const setup = drawnFor(1);
      const mages = setup.mages.map((mage) => ({
        ...mage,
        breaches: ['none', 'open', 'down', 'left'] as const,
      }));
      const battle = startBattle({ ...setup, mages }, random);
      expect(turns(battle)).toEqual([[undefined, 0, 1, 2]]);
      expect(battle.mages[0]?.breaches[1]?.opened).toBe(true);
      expect(changeMageBreach(battle, 0, 0, 'destroy')).toEqual(battle);
      expect(turns(drawBattleTurn(battle, random))).toEqual([[undefined, 0, 1, 2]]);
    });

    it('forgets which breaches were focused when the next turn is drawn', () => {
      const focused = changeMageBreach(
        changeMageBreach(battleFor(2), 0, 1, 'focus'),
        1,
        2,
        'focus',
      );
      const next = drawBattleTurn(focused, random);
      expect(turns(next)).toEqual(turns(focused));
      expect(
        next.mages
          .flatMap(({ breaches }) => breaches)
          .some((breach) => breach && isFocusedThisTurn(breach)),
      ).toBe(false);
    });
  });

  describe('charges', () => {
    const charges = (battle: Battle) => battle.mages.map((mage) => mage.charges);

    it('changes the charges of one mage, between 0 and what their power needs', () => {
      const battle = battleFor(2);
      expect(battle.mages.map(({ maxCharges }) => maxCharges)).toEqual([4, 4]);
      expect(charges(changeCharges(battle, 1, 3))).toEqual([0, 3]);
      expect(charges(changeCharges(battle, 1, 9))).toEqual([0, 4]);
      expect(charges(changeCharges(battle, 1, -1))).toEqual([0, 0]);
    });

    it('spends every charge to activate a power', () => {
      const battle = changeCharges(changeCharges(battleFor(2), 0, 4), 1, 4);
      expect(battle.mages.map(isPowerReady)).toEqual([true, true]);
      expect(charges(activatePower(battle, 0))).toEqual([0, 4]);
    });

    it('does not activate a power that misses a charge', () => {
      const battle = changeCharges(battleFor(1), 0, 3);
      expect(battle.mages.map(isPowerReady)).toEqual([false]);
      expect(activatePower(battle, 0)).toEqual(battle);
    });

    it('is never ready when the power needs no charge', () => {
      const [mage] = battleFor(1).mages;
      if (!mage) throw new Error('No mage');
      expect(isPowerReady({ ...mage, maxCharges: 0 })).toBe(false);
    });
  });

  it('draws the next turn and changes nothing else', () => {
    const battle = battleFor(2);
    const next = drawBattleTurn(battle, random);
    expect(next.turnOrder.drawn).toEqual([battle.turnOrder.deck[0]]);
    expect({ ...next, turnOrder: battle.turnOrder }).toEqual(battle);
  });

  describe('with a nemesis deck', () => {
    const NEMESIS = { kind: 'nemesis' } as const;
    const PLAYER = { kind: 'player', seat: 0 } as const;
    const withTurns = (...deck: Battle['turnOrder']['deck']): Battle => ({
      ...battleFor(1),
      turnOrder: { deck, drawn: [] },
      nemesisCards: {
        deck: ['skewer', 'cleave'].map((cardId) => ({
          cardId,
          type: 'attack',
          tier: 1,
          life: null,
          shield: 0,
          tokens: null,
        })),
        reached: null,
        cards: [],
        discarded: [],
        inPlay: [{ cardId: 'haze', type: 'minion', life: 5, shield: 0, tokens: null }],
        turn: null,
      },
    });
    const inPlay = ({ nemesisCards }: Battle) => nemesisCards?.inPlay.map(({ cardId }) => cardId);

    it('starts the deck of the game face down', () => {
      const { nemesisCards } = startBattle(
        { ...drawnFor(1), nemesis: lifelessNemesis('the-coven', 5) },
        random,
        [nemesisCard('skewer')],
      );
      expect(nemesisCards).toMatchObject({ deck: [{ cardId: 'skewer' }], inPlay: [], turn: null });
    });

    it('does not draw a turn before every nemesis card is resolved', () => {
      const nemesisTurn = drawBattleTurn(withTurns(NEMESIS, PLAYER), random);
      expect(drawBattleTurn(nemesisTurn, random)).toBe(nemesisTurn);
      const revealed = resolveBattleCard(nemesisTurn, random);
      expect(inPlay(revealed)).toEqual(['haze', 'skewer']);
      const playerTurn = drawBattleTurn(revealed, random);
      expect(playerTurn.turnOrder.drawn).toEqual([NEMESIS, PLAYER]);
      expect(inPlay(playerTurn)).toEqual(['haze']);
    });

    it('starts again with the oldest card when the nemesis plays twice in a row', () => {
      const first = resolveBattleCard(drawBattleTurn(withTurns(NEMESIS, NEMESIS), random), random);
      const second = drawBattleTurn(first, random);
      expect(inPlay(second)).toEqual(['haze']);
      expect(second.nemesisCards?.turn).toMatchObject({ current: 0, resolved: 0, revealed: false });
    });

    describe('while the players use their own', () => {
      it('draws every turn without touching the cards of the app', () => {
        const start = withTurns(NEMESIS, NEMESIS, PLAYER);
        const first = drawTurnWithOwnNemesisCards(start, random);
        const last = drawTurnWithOwnNemesisCards(
          drawTurnWithOwnNemesisCards(first, random),
          random,
        );
        expect(first.turnOrder.drawn).toEqual([NEMESIS]);
        expect(last.turnOrder.drawn).toEqual([NEMESIS, NEMESIS, PLAYER]);
        expect(last.nemesisCards).toEqual(start.nemesisCards);
      });

      it('leaves a nemesis turn that the app had started', () => {
        const nemesisTurn = drawBattleTurn(withTurns(NEMESIS, PLAYER, NEMESIS), random);
        const playerTurn = drawTurnWithOwnNemesisCards(nemesisTurn, random);
        expect(playerTurn.turnOrder.drawn).toEqual([NEMESIS, PLAYER]);
        expect(playerTurn.nemesisCards?.turn).toBeNull();
        expect(inPlay(playerTurn)).toEqual(['haze']);
        // Back to the cards of the app: the next nemesis turn goes through them again.
        expect(drawBattleTurn(playerTurn, random).nemesisCards?.turn).toMatchObject({ current: 0 });
      });
    });

    it('leaves the nemesis cards alone during a player turn', () => {
      const battle = drawBattleTurn(withTurns(PLAYER), random);
      expect(battle.nemesisCards?.turn).toBeNull();
      expect(changeBattleCard(battle, 0, 'life', -2, random).nemesisCards?.inPlay[0]?.life).toBe(3);
      expect(inPlay(discardBattleCard(battle, 0, random))).toEqual([]);
    });
  });

  it('changes the life of one target only', () => {
    const battle = battleFor(2);
    expect(changeLife(battle, { kind: 'gravehold' }, -1)).toEqual({ ...battle, graveholdLife: 29 });
    expect(changeLife(battle, { kind: 'nemesis' }, -5)).toEqual({ ...battle, nemesisLife: 65 });
    const hurt = changeLife(battle, { kind: 'mage', seat: 1 }, -3);
    expect(hurt.mages.map(({ life }) => life)).toEqual([10, 7]);
  });

  it('has no nemesis life to change when the nemesis is beaten another way', () => {
    const drawn = drawGameSetup(
      testCatalog({ nemeses: [lifelessNemesis('the-coven', 5)] }),
      DEFAULT_SETUP_CHOICES,
      random,
    );
    if (!drawn.ok) throw new Error('Draw failed');
    const battle = startBattle(drawn.value, random);
    expect(battle.nemesisLife).toBeNull();
    expect(changeLife(battle, { kind: 'nemesis' }, -1)).toEqual(battle);
  });

  it('never goes below 0', () => {
    const battle = battleFor(1);
    expect(changeLife(battle, { kind: 'gravehold' }, -99).graveholdLife).toBe(0);
    expect(changeLife(battle, { kind: 'nemesis' }, -99).nemesisLife).toBe(0);
    expect(changeLife(battle, { kind: 'mage', seat: 0 }, -99).mages[0]?.life).toBe(0);
  });

  it('keeps players and Gravehold at their starting life at most, but not the nemesis', () => {
    const battle = battleFor(1);
    expect(changeLife(battle, { kind: 'gravehold' }, 1).graveholdLife).toBe(30);
    expect(changeLife(battle, { kind: 'mage', seat: 0 }, 1).mages[0]?.life).toBe(10);
    expect(changeLife(battle, { kind: 'nemesis' }, 1).nemesisLife).toBe(71);
  });
});
