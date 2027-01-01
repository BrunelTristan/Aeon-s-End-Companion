import { describe, expect, it } from 'vitest';
import type { DifficultyMode } from '@domain/catalog/DifficultyMode';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES, withDifficultyMode } from '@domain/setup/SetupChoices';
import type { DeckCard } from '@domain/turn-order/TurnOrder';
import {
  constantRandom,
  nemesis,
  nemesisCard,
  sequenceRandom,
  testCatalog,
} from '../../test/catalogFixtures';
import {
  battleStep,
  changeBattleCard,
  changeNemesisTokens,
  discardBattleCard,
  drawBattleTurn,
  drawTurnWithOwnNemesisCards,
  knowsBattleCards,
  loseSideCardTokens,
  resolveBattleCard,
  returnBattleCard,
  startBattle,
  sideCardLoss,
  type Battle,
} from './Battle';

const first = constantRandom(0);
const SIDE_CARDS = ['convoke', 'raze'].map((id) => nemesisCard(id, { type: 'strike', tier: 0 }));
const CLEAVE = nemesisCard('cleave', { sideDraws: 1 });
const SKEWER = nemesisCard('skewer');
const AVATAR = nemesisCard('avatar', { type: 'minion', health: 16, sideDraws: 1 });
const ROLLING = nemesisCard('rolling', { type: 'power', power: 1, sideDraws: 2 });

/** A game where only nemesis turns are left to draw. */
function battleWith(
  deck: readonly NemesisCard[],
  fury: number,
  {
    inPlay = 0,
    sideDeck = true,
    mode = 'normal',
  }: { inPlay?: number; sideDeck?: boolean; mode?: DifficultyMode } = {},
): Battle {
  const drawn = drawGameSetup(
    testCatalog(),
    withDifficultyMode(DEFAULT_SETUP_CHOICES, mode),
    first,
  );
  if (!drawn.ok) throw new Error('Draw failed');
  const rageborne = {
    ...nemesis('rageborne', 2),
    token: { start: fury },
    ...(sideDeck && {
      sideDeck: {
        type: 'strike' as const,
        from: 4,
        tokensLost: { normal: 3, expert: 1 },
      },
    }),
  };
  const battle = startBattle({ ...drawn.value, nemesis: rageborne }, first, deck, SIDE_CARDS);
  const play = battle.nemesisCards;
  const turns: DeckCard[] = [{ kind: 'nemesis' }, { kind: 'nemesis' }, { kind: 'nemesis' }];
  return {
    ...battle,
    nemesisCards: play && {
      ...play,
      deck: play.deck.slice(inPlay),
      inPlay: play.deck.slice(0, inPlay),
    },
    turnOrder: { deck: turns, drawn: [] },
  };
}
const draw = (battle: Battle) => drawBattleTurn(battle, first);
const next = (battle: Battle) => resolveBattleCard(battle, first);
const sideCardOf = ({ sideDeck }: Battle) => sideDeck?.current ?? null;

describe('SideDeck', () => {
  it('draws the side card of an attack with it, and loses 3 tokens only when the players say so', () => {
    const turn = draw(battleWith([CLEAVE, SKEWER], 3));
    expect(sideCardOf(turn)).toEqual({
      cardId: 'convoke',
      by: 'cleave',
      position: 1,
      total: 1,
      tokensLost: null,
    });
    expect(turn.nemesisTokens).toBe(3);
    expect(battleStep(turn)).toBeNull();

    const paid = loseSideCardTokens(turn);
    expect(paid.nemesisTokens).toBe(0);
    expect(sideCardOf(paid)).toMatchObject({ cardId: 'convoke', tokensLost: 3 });
    const after = draw(paid);
    expect(after.nemesisTokens).toBe(0);
    expect(sideCardOf(after)).toBeNull();
  });

  it('takes the side card back once the players use their own nemesis cards', () => {
    const turn = draw(battleWith([CLEAVE, SKEWER], 7));
    expect(sideCardOf(turn)).not.toBeNull();
    const after = drawTurnWithOwnNemesisCards(turn, first);
    expect(after.sideDeck).toMatchObject({ current: null, lastDrawn: false });
    expect(after.nemesisTokens).toBe(7);
  });

  it('never changes the tokens by itself', () => {
    expect(draw(draw(battleWith([CLEAVE, SKEWER], 3))).nemesisTokens).toBe(3);
    const twice = next(next(draw(battleWith([ROLLING, SKEWER], 7, { inPlay: 1 }))));
    expect(twice.nemesisTokens).toBe(7);
  });

  it('removes the tokens of a side card once only', () => {
    const paid = loseSideCardTokens(draw(battleWith([CLEAVE], 7)));
    expect(paid.nemesisTokens).toBe(4);
    expect(loseSideCardTokens(paid)).toBe(paid);
    expect(sideCardLoss(paid)).toBe(3);
  });

  it('has no token to remove without a side card', () => {
    const turn = draw(battleWith([SKEWER], 3));
    expect(loseSideCardTokens(turn)).toBe(turn);
  });

  it.each([
    { fury: 0, loss: 0 },
    { fury: 1, loss: 1 },
    { fury: 2, loss: 2 },
    { fury: 3, loss: 3 },
  ])('never leaves the nemesis with less than 0 tokens ($fury before)', ({ fury, loss }) => {
    const turn = draw(battleWith([CLEAVE, SKEWER], fury));
    expect(sideCardLoss(turn)).toBe(loss);
    expect(loseSideCardTokens(turn).nemesisTokens).toBe(0);
    expect(changeNemesisTokens(turn, -99).nemesisTokens).toBe(0);
    const limited = { ...turn, nemesisTokens: 3, nemesisTokenLimits: { min: 2 } };
    expect(sideCardLoss(limited)).toBe(1);
    expect(loseSideCardTokens(limited).nemesisTokens).toBe(2);
  });

  it('shuffles the side card back: the same card can be drawn again', () => {
    const random = sequenceRandom(0.9, 0.9);
    const turn = drawBattleTurn(battleWith([CLEAVE, CLEAVE], 0), random);
    expect(sideCardOf(turn)?.cardId).toBe('raze');
    expect(sideCardOf(drawBattleTurn(turn, random))?.cardId).toBe('raze');
  });

  it('draws for a minion in play, but not in the turn that reveals it', () => {
    const revealed = draw(battleWith([AVATAR, SKEWER], 0));
    expect(sideCardOf(revealed)).toBeNull();

    const turn = draw(revealed);
    expect(sideCardOf(turn)).toMatchObject({ by: 'avatar' });
    expect(battleStep(turn)).toMatchObject({ next: 'reveal', position: 1, total: 2 });
    const skewer = next(turn);
    expect(sideCardOf(skewer)).toBeNull();
    expect(skewer.nemesisCards?.inPlay).toHaveLength(2);
  });

  it('draws twice in a row for a power, once its last token is removed', () => {
    const turn = draw(battleWith([ROLLING, SKEWER], 7, { inPlay: 1 }));
    expect(sideCardOf(turn)).toMatchObject({ by: 'rolling', position: 1, total: 2 });
    expect(battleStep(turn)).toEqual({ next: 'side-card', position: 1, total: 2 });

    const second = next(loseSideCardTokens(turn));
    expect(second.nemesisTokens).toBe(4);
    expect(sideCardOf(second)).toMatchObject({ position: 2, total: 2, tokensLost: null });
    expect(battleStep(second)).toMatchObject({ next: 'reveal' });

    const skewer = next(loseSideCardTokens(second));
    expect(skewer.nemesisTokens).toBe(1);
    expect(sideCardOf(skewer)).toBeNull();
    expect(skewer.nemesisCards?.inPlay.map(({ cardId }) => cardId)).toEqual(['skewer']);
  });

  it('takes the side card back when its card is discarded, and draws one if that card returns', () => {
    const cancelled = discardBattleCard(draw(battleWith([CLEAVE, SKEWER], 3)), 0, first);
    expect(sideCardOf(cancelled)).toBeNull();
    expect(battleStep(cancelled)).toBeNull();
    expect(sideCardOf(returnBattleCard(cancelled, 0, first))).toMatchObject({ by: 'cleave' });
  });

  it('still draws at the end of the turn once the new card is discarded', () => {
    const cancelled = discardBattleCard(draw(battleWith([CLEAVE, SKEWER], 4)), 0, first);
    expect(battleStep(cancelled)).toEqual({ next: 'last-side-card' });
    expect(sideCardOf(next(cancelled))).toMatchObject({ by: null });
  });

  it('follows the tokens of a power that the players correct', () => {
    const turn = draw(battleWith([{ ...ROLLING, power: 2 }, SKEWER], 7, { inPlay: 1 }));
    expect(sideCardOf(turn)).toBeNull();
    const triggered = changeBattleCard(turn, 0, 'tokens', -1, first);
    expect(sideCardOf(triggered)).toMatchObject({ by: 'rolling', position: 1 });
    const corrected = changeBattleCard(triggered, 0, 'tokens', 1, first);
    expect(sideCardOf(corrected)).toBeNull();
    expect(corrected.nemesisTokens).toBe(7);
  });

  describe('at the end of the nemesis turn', () => {
    it('draws from 4 tokens, before the next turn can be drawn', () => {
      const turn = draw(battleWith([SKEWER, SKEWER], 3));
      expect(battleStep(turn)).toBeNull();

      const angry = changeNemesisTokens(turn, 1);
      expect(battleStep(angry)).toEqual({ next: 'last-side-card' });
      expect(draw(angry)).toBe(angry);

      const sideCard = next(angry);
      expect(sideCardOf(sideCard)).toMatchObject({ cardId: 'convoke', by: null, total: 1 });
      expect(battleStep(sideCard)).toBeNull();
      expect(loseSideCardTokens(sideCard).nemesisTokens).toBe(1);
    });

    it('draws once only, even with 4 tokens left, and again the next turn', () => {
      const sideCard = next(draw(battleWith([SKEWER, SKEWER], 9)));
      expect(battleStep(sideCard)).toBeNull();
      const nextTurn = draw(loseSideCardTokens(sideCard));
      expect(nextTurn.nemesisTokens).toBe(6);
      expect(battleStep(nextTurn)).toEqual({ next: 'last-side-card' });
    });

    it('counts the tokens left after the side card of the last card, removed or not', () => {
      const calm = draw(battleWith([CLEAVE], 6));
      expect(battleStep(calm)).toBeNull();
      expect(battleStep(loseSideCardTokens(calm))).toBeNull();
      const turn = draw(battleWith([CLEAVE], 7));
      expect(battleStep(turn)).toEqual({ next: 'last-side-card' });
      expect(battleStep(loseSideCardTokens(turn))).toEqual({ next: 'last-side-card' });
      const last = next(loseSideCardTokens(turn));
      expect(last.nemesisTokens).toBe(4);
      expect(sideCardOf(last)).toMatchObject({ by: null });
    });

    it('does not draw a second time after an attack brought back', () => {
      const turn = draw(draw(battleWith([CLEAVE, SKEWER], 12)));
      // The first turn ends with a side card of its own.
      const skewer = draw(next(turn));
      const sideCard = next(skewer);
      expect(sideCardOf(sideCard)).toMatchObject({ by: null });

      const back = returnBattleCard(sideCard, 0, first);
      expect(battleStep(back)).toMatchObject({ next: 'card' });
      const cleave = next(back);
      expect(sideCardOf(cleave)).toMatchObject({ by: 'cleave' });
      expect(battleStep(changeNemesisTokens(cleave, 9))).toBeNull();
    });
  });

  describe('in expert mode', () => {
    const expert = { mode: 'expert' } as const;

    it('loses 1 token for a side card instead of 3', () => {
      const turn = draw(battleWith([CLEAVE, SKEWER], 3, expert));
      expect(sideCardLoss(turn)).toBe(1);
      expect(loseSideCardTokens(turn).nemesisTokens).toBe(2);
      expect(sideCardLoss(draw(battleWith([CLEAVE, SKEWER], 0, expert)))).toBe(0);
    });

    it('draws at the end of the turn with the tokens it keeps, removed or not', () => {
      const turn = draw(battleWith([CLEAVE], 5, expert));
      expect(battleStep(turn)).toEqual({ next: 'last-side-card' });
      expect(battleStep(loseSideCardTokens(turn))).toEqual({ next: 'last-side-card' });
      const calm = draw(battleWith([CLEAVE], 4, expert));
      expect(battleStep(calm)).toBeNull();
    });

    it('still draws only once at the end of the turn', () => {
      const sideCard = next(draw(battleWith([SKEWER, SKEWER], 9, expert)));
      const paid = loseSideCardTokens(sideCard);
      expect(paid.nemesisTokens).toBe(8);
      expect(battleStep(paid)).toBeNull();
    });
  });

  it('never draws without a side deck', () => {
    const turn = draw(battleWith([CLEAVE], 9, { sideDeck: false }));
    expect(turn.sideDeck).toBeNull();
    expect(sideCardLoss(turn)).toBe(0);
    expect(battleStep(turn)).toBeNull();
  });

  it('knows whether the catalogue still has its side cards', () => {
    const battle = battleWith([CLEAVE], 1);
    expect(knowsBattleCards(battle, testCatalog({ nemesisCards: [CLEAVE, ...SIDE_CARDS] }))).toBe(
      true,
    );
    expect(knowsBattleCards(battle, testCatalog({ nemesisCards: [CLEAVE] }))).toBe(false);
  });
});
