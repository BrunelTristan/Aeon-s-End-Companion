import { describe, expect, it } from 'vitest';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { constantRandom, testCatalog } from '../../test/catalogFixtures';
import {
  changeCharges,
  changeLife,
  gainMarketCard,
  putOnExtraPile,
  startBattle,
  type Battle,
  type CardGain,
  type LifeTarget,
} from './Battle';
import type { BattleAction } from './BattleAction';
import {
  moveExtraPileCard,
  moveGainedCard,
  rememberAction,
  UNDO_LIMIT,
  undoLastAction,
  type BattleHistory,
} from './BattleHistory';

const random = constantRandom(0.5);

function started(): Battle {
  const setup = drawGameSetup(testCatalog(), DEFAULT_SETUP_CHOICES, random);
  if (!setup.ok) throw new Error('Draw failed');
  return startBattle(setup.value, random);
}

interface Game {
  battle: Battle;
  history: BattleHistory;
}
type Step = [BattleAction, (battle: Battle) => Battle];

const life = (target: LifeTarget, change: number): Step => [
  { kind: 'count', counter: { of: 'life', target } },
  (battle) => changeLife(battle, target, change),
];
const gravehold = (change: number) => life({ kind: 'gravehold' }, change);
const mage = (seat: number, change: number) => life({ kind: 'mage', seat }, change);
const charge = (seat: number, change: number): Step => [
  { kind: 'count', counter: { of: 'charges', seat } },
  (battle) => changeCharges(battle, seat, change),
];

const gain = (place: CardGain['place']): Step => {
  const card = { seat: 0, index: 0, cardId: 'Jade', place };
  return [{ kind: 'gainCard', ...card }, (battle) => gainMarketCard(battle, card)];
};

const play = (...steps: Step[]): Game =>
  steps.reduce<Game>(
    ({ battle, history }, [action, change]) => {
      const after = change(battle);
      return { battle: after, history: rememberAction(history, { action, before: battle }, after) };
    },
    { battle: started(), history: [] },
  );

describe('BattleHistory', () => {
  it('has nothing to undo at the start', () => {
    expect(undoLastAction([])).toBeNull();
  });

  it('goes back one action at a time, the last one first', () => {
    const { history } = play(gravehold(-1), mage(0, -1));
    const once = undoLastAction(history);
    expect(once?.battle).toEqual(play(gravehold(-1)).battle);
    const twice = undoLastAction(once?.history ?? []);
    expect(twice).toEqual({ battle: started(), history: [] });
  });

  it('sends the card just gained elsewhere, as if it had gone there at once', () => {
    const { history } = play(gravehold(-1), gain('discarded'));
    const inHand = moveGainedCard(history, 'hand');
    expect(inHand).toEqual(play(gravehold(-1), gain('hand')));
    expect(moveGainedCard(inHand?.history ?? [], 'deck')).toEqual(
      play(gravehold(-1), gain('deck')),
    );
  });

  it('moves no gained card after another action', () => {
    expect(moveGainedCard([], 'hand')).toBeNull();
    expect(moveGainedCard(play(gain('discarded'), mage(0, -1)).history, 'hand')).toBeNull();
  });

  it('sends the card just put on the extra pile to its other end, as one action', () => {
    const rule = { type: 'devoured', startsWith: 'gem', emptyDamage: 2 } as const;
    const before: Battle = { ...started(), extraPile: { rule, cards: ['Opal'], missing: [] } };
    const put = { index: 0, cardId: 'Jade', end: 'last' } as const;
    const action = { kind: 'putOnExtraPile', ...put } as const;
    const battle = putOnExtraPile(before, put);
    const moved = moveExtraPileCard(rememberAction([], { action, before }, battle), 'first');
    expect(moved?.battle.extraPile?.cards).toEqual(['Opal', 'Jade']);
    expect(moved?.battle.market).toEqual(battle.market);
    expect(undoLastAction(moved?.history ?? [])).toEqual({ battle: before, history: [] });
    expect(moveExtraPileCard(play(gain('hand')).history, 'first')).toBeNull();
  });

  it('only keeps the last actions', () => {
    const steps = Array.from({ length: UNDO_LIMIT + 3 }, (_, n) => mage(n % 2, -1));
    const { history } = play(...steps);
    expect(history).toHaveLength(UNDO_LIMIT);
    expect(history[0]?.before).toEqual(play(...steps.slice(0, 3)).battle);
  });

  it('does not remember an action that changed nothing', () => {
    expect(play(gravehold(1)).history).toEqual([]);
    expect(play(gravehold(-1), mage(0, 1)).history).toHaveLength(1);
  });

  it('counts the changes of a counter in a row as one action', () => {
    const { battle, history } = play(...Array.from({ length: 12 }, () => gravehold(-1)));
    expect(battle.graveholdLife).toBe(18);
    expect(history).toHaveLength(1);
    expect(undoLastAction(history)?.battle).toEqual(started());
  });

  it('keeps apart the changes of two counters, or with another action in between', () => {
    expect(play(mage(0, -1), mage(1, -1), charge(1, 1)).history).toHaveLength(3);
    expect(play(gravehold(-1), mage(0, -1), gravehold(-1)).history).toHaveLength(3);
  });

  it('forgets the changes of a counter that cancel each other', () => {
    const { history } = play(gravehold(-1), charge(0, 1), charge(0, -1));
    expect(history).toHaveLength(1);
    // The change before them then goes on.
    expect(play(gravehold(-1), charge(0, 1), charge(0, -1), gravehold(-1)).history).toHaveLength(1);
  });
});
