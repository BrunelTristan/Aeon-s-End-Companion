import { describe, expect, it } from 'vitest';
import { constantRandom, testCatalog } from '../../test/catalogFixtures';
import { drawGameSetup, type GameSetup } from './GameSetup';
import { restoreGameSetup, saveGameSetup } from './SavedGameSetup';
import { DEFAULT_SETUP_CHOICES, type SetupChoices } from './SetupChoices';

const catalog = testCatalog();

const drawn = (): GameSetup => {
  const result = drawGameSetup(catalog, DEFAULT_SETUP_CHOICES, constantRandom(0.5));
  if (!result.ok) throw new Error(`Draw failed: ${result.error.reason}`);
  return result.value;
};

describe('saved game setup', () => {
  it('keeps only ids', () => {
    const setup = drawn();
    const saved = saveGameSetup(setup);
    expect(saved.nemesisId).toBe(setup.nemesis.id);
    expect(saved.mageIds).toEqual(setup.mages.map((mage) => mage.id));
    expect(saved.market).toEqual(setup.market.map(({ slot, card }) => ({ slot, cardId: card.id })));
    expect(JSON.stringify(saved)).not.toContain('text');
  });

  it('restores the same game from the catalogue', () => {
    const setup = drawn();
    expect(restoreGameSetup(saveGameSetup(setup), catalog)).toEqual(setup);
  });

  it('restores a game kept before the difficulty mode existed, as a normal one', () => {
    const setup = drawn();
    const saved = saveGameSetup(setup);
    const older: Partial<SetupChoices> = { ...saved.choices };
    Reflect.deleteProperty(older, 'difficultyMode');
    const restored = restoreGameSetup({ ...saved, choices: older as SetupChoices }, catalog);
    expect(restored).toEqual(setup);
  });

  it('restores the current card texts, not the ones of the draw', () => {
    const setup = drawn();
    const first = setup.market[0];
    if (!first) throw new Error('Empty market');
    const updated = testCatalog({
      cards: catalog.cards.map((card) =>
        card.id === first.card.id ? { ...card, text: { en: 'Gain 2 Æ.' } } : card,
      ),
    });
    expect(restoreGameSetup(saveGameSetup(setup), updated)?.market[0]?.card.text.en).toBe(
      'Gain 2 Æ.',
    );
  });

  it('gives up when the catalogue no longer has a card, mage or nemesis of the game', () => {
    const saved = saveGameSetup(drawn());
    const without = (overrides: Parameters<typeof testCatalog>[0]) =>
      restoreGameSetup(saved, testCatalog(overrides));
    expect(
      without({ cards: catalog.cards.filter((card) => card.id !== saved.market[3]?.cardId) }),
    ).toBeNull();
    expect(
      without({ mages: catalog.mages.filter((mage) => mage.id !== saved.mageIds[1]) }),
    ).toBeNull();
    expect(without({ nemeses: [] })).toBeNull();
  });
});
