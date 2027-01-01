import { describe, expect, it } from 'vitest';
import { mage, nemesis, readyMadeCards } from '../../test/catalogFixtures';
import {
  activeMageChoices,
  DEFAULT_SETUP_CHOICES,
  sanitizeChoices,
  withDifficulty,
  withDifficultyMode,
  withMage,
  withNemesis,
  withPlayerCount,
  withPreset,
  type SetupChoices,
} from './SetupChoices';

describe('SetupChoices', () => {
  it('defaults to two players, a random market, a random nemesis and random mages', () => {
    expect(DEFAULT_SETUP_CHOICES).toEqual({
      playerCount: 2,
      presetId: 'random',
      nemesisId: null,
      difficulty: 'any',
      difficultyMode: 'normal',
      mageIds: [null, null, null, null],
    });
  });

  it('keeps hidden mage choices when the player count goes down and up again', () => {
    const four = withMage(withPlayerCount(DEFAULT_SETUP_CHOICES, 4), 3, 'mist');
    const one = withPlayerCount(four, 1);
    expect(activeMageChoices(one)).toEqual([null]);
    expect(activeMageChoices(withPlayerCount(one, 4))).toEqual([null, null, null, 'mist']);
  });

  it('gives a mage to one player only', () => {
    const choices = withMage(withMage(DEFAULT_SETUP_CHOICES, 0, 'brama'), 1, 'brama');
    expect(choices.mageIds).toEqual([null, 'brama', null, null]);
    expect(withMage(choices, 1, null).mageIds).toEqual([null, null, null, null]);
  });

  it('switches the nemesis back to random when a difficulty is picked', () => {
    const chosen = withNemesis(DEFAULT_SETUP_CHOICES, 'rageborne');
    expect(chosen.nemesisId).toBe('rageborne');
    expect(withDifficulty(chosen, 'hard')).toMatchObject({ nemesisId: null, difficulty: 'hard' });
  });

  it('keeps the nemesis when the difficulty mode changes', () => {
    const chosen = withNemesis(DEFAULT_SETUP_CHOICES, 'rageborne');
    expect(withDifficultyMode(chosen, 'expert')).toEqual({
      ...chosen,
      difficultyMode: 'expert',
    });
  });

  it('only accepts known presets', () => {
    expect(withPreset(DEFAULT_SETUP_CHOICES, 'setup-3').presetId).toBe('setup-3');
    expect(withPreset(DEFAULT_SETUP_CHOICES, 'unknown').presetId).toBe('random');
  });

  describe('with a ready-made market', () => {
    const chosen = withMage(withNemesis(DEFAULT_SETUP_CHOICES, 'CrookedMask'), 0, 'Kadir');

    it('takes the nemesis of the tutorial, and its mages with four players only', () => {
      expect(withPreset(chosen, 'aeons-end:tutorial')).toEqual({
        ...chosen,
        presetId: 'aeons-end:tutorial',
        nemesisId: 'Rageborne',
      });
      expect(withPreset(withPlayerCount(chosen, 4), 'aeons-end:tutorial')).toMatchObject({
        nemesisId: 'Rageborne',
        mageIds: ['Adelheim', 'Brama', 'Jian', 'Mist'],
      });
    });

    it('keeps the nemesis and the mages when the market suggests nobody', () => {
      const four = withPlayerCount(chosen, 4);
      for (const presetId of ['legacy:tutorial', 'aeons-end:deck-destruction']) {
        expect(withPreset(four, presetId)).toEqual({ ...four, presetId });
      }
    });
  });

  describe('sanitizeChoices', () => {
    const owned = {
      cards: [],
      mages: [mage('brama'), mage('jian')],
      nemeses: [nemesis('rageborne', 3)],
    };

    it('keeps valid choices', () => {
      const choices: SetupChoices = {
        playerCount: 3,
        presetId: 'setup-2',
        nemesisId: 'rageborne',
        difficulty: 'easy',
        difficultyMode: 'expert',
        mageIds: ['brama', null, 'jian', null],
      };
      expect(sanitizeChoices(choices, owned)).toEqual(choices);
    });

    it('keeps a ready-made market as long as all of its cards are owned', () => {
      const choices = { ...DEFAULT_SETUP_CHOICES, presetId: 'legacy:tutorial' };
      const cards = readyMadeCards('legacy:tutorial');
      expect(sanitizeChoices(choices, { ...owned, cards }).presetId).toBe('legacy:tutorial');
      expect(sanitizeChoices(choices, { ...owned, cards: cards.slice(1) }).presetId).toBe('random');
    });

    it('drops what the collection no longer owns, duplicates and unknown values', () => {
      const broken = {
        playerCount: 7,
        presetId: 'gone',
        nemesisId: 'umbra-titan',
        difficulty: 'nightmare',
        difficultyMode: 'nightmare',
        mageIds: ['brama', 'brama', 'kadir'],
      } as unknown as SetupChoices;
      expect(sanitizeChoices(broken, owned)).toEqual({
        ...DEFAULT_SETUP_CHOICES,
        mageIds: ['brama', null, null, null],
      });
    });
  });
});
