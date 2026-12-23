import { describe, expect, it } from 'vitest';
import { mage, nemesis } from '../../test/catalogFixtures';
import {
  activeMageChoices,
  DEFAULT_SETUP_CHOICES,
  sanitizeChoices,
  withDifficulty,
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

  it('only accepts known presets', () => {
    expect(withPreset(DEFAULT_SETUP_CHOICES, 'setup-3').presetId).toBe('setup-3');
    expect(withPreset(DEFAULT_SETUP_CHOICES, 'unknown').presetId).toBe('random');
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
        mageIds: ['brama', null, 'jian', null],
      };
      expect(sanitizeChoices(choices, owned)).toEqual(choices);
    });

    it('drops what the collection no longer owns, duplicates and unknown values', () => {
      const broken = {
        playerCount: 7,
        presetId: 'gone',
        nemesisId: 'umbra-titan',
        difficulty: 'nightmare',
        mageIds: ['brama', 'brama', 'kadir'],
      } as unknown as SetupChoices;
      expect(sanitizeChoices(broken, owned)).toEqual({
        ...DEFAULT_SETUP_CHOICES,
        mageIds: ['brama', null, null, null],
      });
    });
  });
});
