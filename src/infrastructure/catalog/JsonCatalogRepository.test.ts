import { describe, expect, it, vi } from 'vitest';
import { buildNemesisDecks } from '@domain/battle/NemesisDeck';
import type { Catalog } from '@domain/catalog/Catalog';
import type { Nemesis } from '@domain/catalog/Nemesis';
import { Collection } from '@domain/collection/Collection';
import { ownedBasicNemesisCards, ownedContent } from '@domain/collection/OwnedContent';
import { READY_MADE_MARKETS, readyMadePiles } from '@domain/market/readyMadeMarkets';
import { PLAYER_COUNTS } from '@domain/setup/SetupChoices';
import { LANGUAGES, localize, type Language, type LocalizedText } from '@domain/shared/Language';
import { JsonCatalogRepository } from './JsonCatalogRepository';

/** Boxes whose upstream data has no mages or no nemeses (checked when the data was imported). */
const BOXES_WITHOUT_MAGES = ['legacy', 'buried-secrets', 'the-ruins'];
const BOXES_WITHOUT_NEMESES = ['buried-secrets', 'the-ruins', 'tales-of-old-gravehold'];

/** Basic nemesis cards printed in each box: tiers 1, 2 and 3, then the upgraded ones. */
const BASIC_NEMESIS_CARDS = {
  'aeons-end': [8, 7, 7, 0],
  'war-eternal': [9, 8, 8, 0],
  'the-outer-dark': [1, 1, 1, 0],
  legacy: [8, 7, 7, 0],
  'buried-secrets': [3, 3, 3, 0],
  'the-new-age': [12, 11, 11, 15],
  'the-ancients': [0, 0, 0, 4],
  outcasts: [8, 7, 7, 15],
  'legacy-of-gravehold': [8, 7, 7, 16],
  'the-descent': [8, 7, 7, 15],
  'beyond-the-breach': [8, 7, 7, 15],
};

/** The texts printed on the board of a nemesis. */
const boardTexts = ({
  board: { unleash, rules, increasedDifficulty, setup },
}: Nemesis): LocalizedText[] => [unleash, rules, increasedDifficulty, ...(setup ? [setup] : [])];

describe('JsonCatalogRepository with the bundled data', () => {
  /** Every language, loaded one by one the way the app does. */
  const readAll = async (): Promise<Catalog> => {
    const repository = new JsonCatalogRepository();
    for (const language of LANGUAGES) await repository.readIn(language);
    return repository.read();
  };
  const catalogPromise = readAll();

  it('only has the languages asked for', async () => {
    const repository = new JsonCatalogRepository();
    const gem = async () =>
      (await repository.read()).cards.find(({ id }) => id === 'DiamondCluster');
    expect((await gem())?.name).toEqual({ en: 'Diamond Cluster' });
    await repository.readIn('de');
    expect((await gem())?.name).toEqual({ en: 'Diamond Cluster', de: 'Rohdiamant' });
  });

  it.each(READY_MADE_MARKETS.map((market) => [market.id, market] as const))(
    'has all that the ready-made market %s needs in its box alone',
    async (_, market) => {
      const owned = ownedContent(await catalogPromise, Collection.of([market.expansionId]));
      const cards = readyMadePiles(market, owned.cards)?.map(({ card }) => card);
      expect(cards?.map(({ type }) => type)).toEqual([
        ...Array<string>(3).fill('gem'),
        ...Array<string>(2).fill('relic'),
        ...Array<string>(4).fill('spell'),
      ]);
      const { nemesisId, mageIds = [] } = market;
      if (nemesisId) expect(owned.nemeses.map(({ id }) => id)).toContain(nemesisId);
      expect(owned.mages.map(({ id }) => id)).toEqual(expect.arrayContaining([...mageIds]));
    },
  );

  it('has every ready-made market when all the boxes are owned', async () => {
    const catalog = await catalogPromise;
    const everyBox = Collection.of(catalog.expansions.map(({ id }) => id));
    const { cards } = ownedContent(catalog, everyBox);
    expect(READY_MADE_MARKETS.filter((market) => !readyMadePiles(market, cards))).toEqual([]);
  });

  it('has the 27 boxes of waves 1 to 9, 8 of them standalone', async () => {
    const { expansions } = await catalogPromise;
    expect(expansions).toHaveLength(27);
    expect(new Set(expansions.map((expansion) => expansion.wave))).toEqual(
      new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]),
    );
    expect(
      expansions.filter((expansion) => expansion.kind === 'standalone').map((e) => e.id),
    ).toEqual([
      'aeons-end',
      'war-eternal',
      'legacy',
      'the-new-age',
      'outcasts',
      'legacy-of-gravehold',
      'the-descent',
      'beyond-the-breach',
    ]);
  });

  it('lists the boxes by wave, standalone first', async () => {
    const { expansions } = await catalogPromise;
    const order = expansions.map((expansion) => [expansion.wave, expansion.kind === 'standalone']);
    const sorted = [...order].sort(([waveA, standaloneA], [waveB, standaloneB]) =>
      waveA === waveB ? Number(standaloneB) - Number(standaloneA) : Number(waveA) - Number(waveB),
    );
    expect(order).toEqual(sorted);
  });

  it('has unique ids in each list', async () => {
    const catalog = await catalogPromise;
    for (const list of [
      catalog.expansions,
      catalog.cards,
      catalog.mages,
      [...catalog.starterCards, ...catalog.mageCards],
      catalog.nemeses,
      catalog.nemesisCards,
    ]) {
      const ids = list.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('puts every card, mage and nemesis in a known box', async () => {
    const catalog = await catalogPromise;
    const expansionIds = new Set(catalog.expansions.map((expansion) => expansion.id));
    for (const item of [...catalog.cards, ...catalog.mages, ...catalog.nemeses]) {
      expect(expansionIds).toContain(item.expansionId);
    }
  });

  it('gives every box supply cards, and mages and nemeses where the data has some', async () => {
    const catalog = await catalogPromise;
    for (const { id } of catalog.expansions) {
      const inBox = (item: { expansionId: string }) => item.expansionId === id;
      expect(catalog.cards.some(inBox), `${id} has cards`).toBe(true);
      expect(catalog.mages.some(inBox), `${id} has mages`).toBe(!BOXES_WITHOUT_MAGES.includes(id));
      expect(catalog.nemeses.some(inBox), `${id} has nemeses`).toBe(
        !BOXES_WITHOUT_NEMESES.includes(id),
      );
    }
  });

  it('has gems, relics and spells with whole, non-negative costs', async () => {
    const { cards } = await catalogPromise;
    for (const type of ['gem', 'relic', 'spell'] as const) {
      expect(cards.filter((card) => card.type === type).length).toBeGreaterThan(50);
    }
    for (const card of cards) {
      expect(Number.isInteger(card.cost) && card.cost >= 0, card.id).toBe(true);
    }
  });

  it('gives every mage at least one unique card to start with', async () => {
    const { mages, mageCards } = await catalogPromise;
    for (const { id } of mages) {
      const starters = mageCards.filter((card) => !card.side && card.mageIds.includes(id));
      expect(starters.length, id).toBeGreaterThan(0);
    }
    expect(mageCards).toHaveLength(239);
    expect(mageCards.filter((card) => card.side)).toHaveLength(105);
  });

  it('gives every mage 10 starting cards, with each of their unique cards that is not a side card', async () => {
    const { mages, mageCards, starterCards } = await catalogPromise;
    expect(starterCards.map(({ id, type, cost }) => [id, type, cost])).toEqual([
      ['Crystal', 'gem', 0],
      ['Spark', 'spell', 0],
    ]);
    for (const { name, text } of starterCards) {
      for (const language of LANGUAGES) expect(name[language] && text[language]).toBeTruthy();
    }
    for (const { id, startingHand, startingDeck } of mages) {
      const cards = [...startingHand, ...startingDeck];
      expect(cards, id).toHaveLength(10);
      const own = mageCards.filter((card) => !card.side && card.mageIds.includes(id));
      expect(cards, id).toEqual(expect.arrayContaining(own.map((card) => card.id)));
    }
    const adelheim = mages.find(({ id }) => id === 'Adelheim');
    expect(adelheim?.startingHand).toEqual([
      'AmethystShard',
      'Crystal',
      'Crystal',
      'Spark',
      'Spark',
    ]);
    expect(adelheim?.startingDeck).toEqual(Array(5).fill('Crystal'));
  });

  it('places the breaches of the mages as on their boards', async () => {
    const { mages } = await catalogPromise;
    const breachesOf = (box: string) =>
      Object.fromEntries(
        mages
          .filter(({ expansionId }) => expansionId === box)
          .map(({ id, breaches }) => [id, breaches]),
      );
    expect(breachesOf('aeons-end')).toEqual({
      Adelheim: ['open', 'left', 'right', 'down'],
      Brama: ['open', 'down', 'right', 'left'],
      Jian: ['open', 'open', 'right', 'down'],
      Kadir: ['open', 'left', 'down', 'left'],
      Lash: ['open', 'left', 'right', 'left'],
      Mist: ['open', 'left', 'down', 'down'],
      Phaedraxa: ['none', 'open', 'down', 'left'],
      Xaxos: ['open', 'right', 'right', 'down'],
    });
    expect(breachesOf('southern-village')['Lucien']).toEqual([
      'open',
      { position: 'up', openCosts: [2] },
      { position: 'up', openCosts: [4] },
      { position: 'up', openCosts: [5] },
    ]);
  });

  it('knows the opened breaches that do not add the usual damage', async () => {
    const { mages } = await catalogPromise;
    const damagesOf = (mageId: string) => mages.find(({ id }) => id === mageId)?.castDamages;
    expect(damagesOf('Lucien')).toEqual([0, 0, 0, 3]);
    expect(damagesOf('Sahala')).toEqual([0, 0, 1, 2]);
    expect(mages.filter((mage) => mage.expansionId === 'aeons-end' && mage.castDamages)).toEqual(
      [],
    );
  });

  it('knows every spell that touches two breaches, as its text says', async () => {
    const { cards } = await catalogPromise;
    const idsOf = (found: typeof cards) => found.map(({ id }) => id);
    const twoBreaches = cards.filter(({ touchesTwoBreaches }) => touchesTwoBreaches);
    expect(idsOf(twoBreaches)).toHaveLength(4);
    expect(idsOf(twoBreaches)).toEqual(
      idsOf(cards.filter(({ text }) => text.en.includes('touches both breaches'))),
    );
  });

  it('knows every card that makes each player reveal their top card, as its text says', async () => {
    const { cards } = await catalogPromise;
    const idsOf = (found: typeof cards) => found.map(({ id }) => id);
    const revealing = idsOf(cards.filter(({ revealsEveryDeck }) => revealsEveryDeck));
    expect(revealing).toEqual(['SiftersPearl', 'TimeRift']);
    expect(revealing).toEqual(
      idsOf(cards.filter(({ text }) => /Each player (may )?reveals? the top card/.test(text.en))),
    );
  });

  it('has mages with several unique cards', async () => {
    const { mageCards } = await catalogPromise;
    const cardsOf = (mageId: string) =>
      mageCards.filter(({ mageIds }) => mageIds.includes(mageId)).map(({ id }) => id);
    expect(cardsOf('Adelheim')).toEqual(['AmethystShard']);
    expect(cardsOf('Qu')).toEqual(['ChangeForm', 'MeldedRadite']);
    expect(cardsOf('Kel')).toEqual(['EntwinedAmethyst', 'TruliteOfEnergy']);
    expect(cardsOf('IncoLOG')).toHaveLength(6);
  });

  it('shares unique cards between Ilya and Kel, and between the versions of a mage', async () => {
    const { mageCards } = await catalogPromise;
    const shared: Record<string, string[]> = {};
    for (const { id, mageIds } of mageCards) {
      if (mageIds.length > 1) (shared[mageIds.join(' + ')] ??= []).push(id);
    }
    expect(shared).toEqual({
      'Ilya + Kel': ['EntwinedAmethyst'],
      'IlyaLOG + KelLOG': ['EntangledTourmaline'],
      'Mazra + MazraLOG': [
        'MazrasStudies',
        'MazrasArc',
        'MazrasWisdom',
        'MazrasGift',
        'MazrasInferno',
      ],
      'Razra + RazraLOG': ['RipHelp', 'RipFetch', 'RipGo', 'RipAttack', 'RipEat'],
    });
  });

  it('starts the effect of every unique spell with "Cast"', async () => {
    const { mageCards } = await catalogPromise;
    for (const { id, type, text } of mageCards) {
      expect(text.en.includes('**Cast:**'), id).toBe(type === 'spell');
    }
  });

  it('has nemesis difficulties from 1 to 10, and a life for all but three nemeses', async () => {
    const { nemeses } = await catalogPromise;
    for (const nemesis of nemeses) {
      expect(nemesis.difficulty).toBeGreaterThanOrEqual(1);
      expect(nemesis.difficulty).toBeLessThanOrEqual(10);
    }
    expect(nemeses.filter(({ health }) => health === undefined).map(({ id }) => id)).toEqual([
      'Experiment153',
      'MotherOfRust',
      'TheCoven',
    ]);
  });

  it('gives a token to every nemesis whose board or own cards add, remove or count its tokens', async () => {
    const { nemeses, nemesisCards } = await catalogPromise;
    const collects = /(?<!\b(this|it) )\b(gains?|loses?|has) [^.,]*\b(nemesis|Fury|rubble) tokens?/;
    for (const nemesis of nemeses) {
      const { id, name, token } = nemesis;
      const cards = nemesisCards.filter((c) => c.nemesisId === id).map(({ text }) => text);
      const texts = [...cards, ...boardTexts(nemesis)].map(({ en }) => en);
      if (texts.some((text) => collects.test(text))) expect(token, name.en).toBeDefined();
    }
    expect(
      nemeses.flatMap(({ id, token }) => (token?.name ? [[id, token.name.en, token.start]] : [])),
    ).toEqual([
      ['CarapaceQueen', 'Husks', 2],
      ['Rageborne', 'Fury', 1],
      ['Fortress', 'Rubble', [3, 3, 3, 0]],
    ]);
  });

  it('starts each nemesis with the tokens its board gives during setup', async () => {
    const { nemeses } = await catalogPromise;
    const starting = nemeses.filter(({ token }) => token && token.start !== 0);
    expect(Object.fromEntries(starting.map(({ id, token }) => [id, token?.start]))).toEqual({
      CarapaceQueen: 2,
      Rageborne: 1,
      GateWitch: 1,
      MagusOfCloaks: 4,
      UmbraTitan: 8,
      Fenrix: [2, 2, 1, 0],
      TheWailing: 1,
      Fortress: [3, 3, 3, 0],
      Stonemonger: [1, 1, 1, 0],
      HeraldOfTheEnd: [2, 2, 1, 0],
      CorruptionsCore: [2, 2, 0, 0],
      TheWrath: 1,
      TwiceDeadProphet: [2, 2, 1, 0],
    });
  });

  it('limits the tokens of the nemeses whose board says so', async () => {
    const { nemeses } = await catalogPromise;
    const limited = nemeses.filter(({ token }) => token?.min ?? token?.max);
    expect(limited.map(({ id, token }) => [id, token?.min, token?.max])).toEqual([
      ['CarapaceQueen', undefined, 15],
      ['MagusOfCloaks', 2, 8],
    ]);
  });

  it('has the Husk Track in every language, with buttons that do what its lines say', async () => {
    const { nemeses } = await catalogPromise;
    const boards = nemeses.filter(({ sideBoard }) => sideBoard);
    expect(boards.map(({ id }) => id)).toEqual(['CarapaceQueen']);
    const board = boards[0]?.sideBoard;
    expect(
      board?.lines.map(({ upTo, text, effect, defeat }) => [
        upTo,
        text.en,
        effect &&
          ('tokens' in effect ? effect.tokens : `Gravehold ${String(effect.graveholdDamage)}`),
        defeat,
      ]),
    ).toEqual([
      [3, 'Place four husks into play.', 4, undefined],
      [6, 'Any player discards a prepped spell. Place two husks into play.', 2, undefined],
      [10, 'Gravehold suffers 5 damage.', 'Gravehold 5', undefined],
      [12, 'The player with the lowest life suffers 3 damage. Discard a husk.', -1, undefined],
      [15, 'The players lose.', undefined, true],
    ]);
  });

  it('marks the cards whose text the app can apply to the nemesis deck or discard pile', async () => {
    const { nemesisCards } = await catalogPromise;
    const effectOf = (text: string) => {
      if (/discard the top (card|two cards) of the nemesis deck/i.test(text)) return 'discard-top';
      if (/most recently discarded minion.* in the nemesis discard pile/i.test(text))
        return 'return-minion';
      if (/most recently discarded attack/i.test(text)) return 'return-attack';
      return undefined;
    };
    for (const { id, tier, text, pileEffect } of nemesisCards) {
      expect(pileEffect, id).toBe(tier === 0 ? undefined : effectOf(text.en));
    }
  });

  it('marks the cards whose text puts them at the bottom of the nemesis deck', async () => {
    const { nemesisCards } = await catalogPromise;
    const ruleOf = (text: string) => {
      if (/when this minion is discarded .* on the bottom of the nemesis deck/i.test(text))
        return 'discarded';
      if (/place this card on the bottom of the nemesis deck/i.test(text)) return 'resolved';
      return undefined;
    };
    for (const { id, text, toDeckBottom } of nemesisCards) {
      expect(toDeckBottom, id).toBe(ruleOf(text.en));
    }
    expect(nemesisCards.filter(({ toDeckBottom }) => toDeckBottom)).toHaveLength(4);
  });

  it('knows the life that a card gives to the tokens of its nemesis', async () => {
    const { nemesisCards } = await catalogPromise;
    for (const { id, text, tokenLife } of nemesisCards) {
      const life = /^Husks have (\d+) life\./m.exec(text.en)?.[1];
      expect(tokenLife, id).toBe(life && Number(life));
    }
    const giving = nemesisCards.filter(({ tokenLife }) => tokenLife);
    expect(giving.map(({ id }) => id)).toEqual(['FoulMultitudes']);
  });

  it('counts the side cards that a card makes its nemesis draw', async () => {
    const { nemeses, nemesisCards } = await catalogPromise;
    const drawsOf = (text: string) =>
      /\bStrikes twice\b/.test(text) ? 2 : /\bStrikes\b/.test(text) ? 1 : undefined;
    for (const { id, text, sideDraws } of nemesisCards) {
      expect(sideDraws, id).toBe(drawsOf(text.en));
    }
    const drawing = nemesisCards.filter(({ sideDraws }) => sideDraws).map(({ id }) => id);
    expect(drawing.sort()).toEqual(['AvatarOfWrath', 'Cleave', 'RollingDeath']);

    // Every nemesis with a side deck of strikes has the rule to use them, and the other way round.
    const decks = nemesisCards.filter(({ type }) => type === 'strike');
    for (const { id, sideDeck } of nemeses) {
      expect(
        decks.some(({ nemesisId }) => nemesisId === id),
        id,
      ).toBe(sideDeck !== undefined);
    }
    expect(nemeses.find(({ id }) => id === 'Rageborne')?.sideDeck).toEqual({
      type: 'strike',
      from: 4,
      tokensLost: { normal: 3, expert: 1 },
    });
    expect(decks).toHaveLength(6);
  });

  it('has the corruptions of both Crooked Masks, and the rule to gain them', async () => {
    const { nemeses, nemesisCards } = await catalogPromise;
    const corruptions = nemesisCards.filter(({ type }) => type === 'corruption');
    for (const { id, sidePile } of nemeses) {
      expect(
        corruptions.some(({ nemesisId }) => nemesisId === id),
        id,
      ).toBe(sidePile !== undefined);
    }
    for (const mask of ['CrookedMask', 'CrookedMask-BTB']) {
      expect(nemeses.find(({ id }) => id === mask)?.sidePile, mask).toEqual({
        type: 'corruption',
        emptyDamage: 2,
      });
      expect(corruptions.filter(({ nemesisId }) => nemesisId === mask)).toHaveLength(11);
    }
  });

  it('has the rule of the devoured pile of Prince of Gluttons, and the cards that fill it', async () => {
    const { nemeses, nemesisCards } = await catalogPromise;
    expect(nemeses.filter(({ extraPile }) => extraPile).map(({ id }) => id)).toEqual([
      'PrinceOfGluttons',
    ]);
    const rule = nemeses.find(({ id }) => id === 'PrinceOfGluttons')?.extraPile;
    expect(rule).toEqual({
      type: 'devoured',
      startsWith: 'gem',
      moreCards: { normal: 0, expert: 9 },
      emptyDamage: 2,
    });
    const own = nemesisCards.filter(({ nemesisId }) => nemesisId === 'PrinceOfGluttons');
    expect(own.some(({ text }) => /\bDevour/.test(text.en))).toBe(true);
  });

  it('has the basic nemesis cards of every box', async () => {
    const { nemesisCards } = await catalogPromise;
    const counts: Record<string, number[]> = {};
    for (const { nemesisId, expansionId, tier, upgraded } of nemesisCards) {
      if (nemesisId !== undefined) continue;
      const count = (counts[expansionId] ??= [0, 0, 0, 0]);
      const column = upgraded ? 3 : tier - 1;
      count[column] = (count[column] ?? 0) + 1;
    }
    expect(counts).toEqual(BASIC_NEMESIS_CARDS);
  });

  it('has 3 own cards per tier for every nemesis, with two known exceptions', async () => {
    const { nemeses, nemesisCards } = await catalogPromise;
    for (const { id } of nemeses) {
      const perTier = [1, 2, 3].map(
        (tier) => nemesisCards.filter((c) => c.nemesisId === id && c.tier === tier).length,
      );
      const expected =
        id === 'MistRevealed'
          ? [3, 3, 10]
          : id === 'ParadoxOfMythAndBone'
            ? [10, 10, 10]
            : [3, 3, 3];
      expect(perTier, id).toEqual(expected);
    }
  });

  it('lets every standalone box, alone, build the deck of each nemesis for 1 to 4 players', async () => {
    const catalog = await catalogPromise;
    const random = { next: () => 0.5 };
    for (const { id: box } of catalog.expansions.filter(({ kind }) => kind === 'standalone')) {
      const basics = ownedBasicNemesisCards(catalog, Collection.of([box]));
      for (const { id } of catalog.nemeses) {
        const own = catalog.nemesisCards.filter(({ nemesisId }) => nemesisId === id);
        const sizes = PLAYER_COUNTS.map((playerCount) => {
          const decks = buildNemesisDecks(own, basics, playerCount, random);
          return decks.ok ? decks.value.map(({ cards }) => cards.length) : decks.error;
        });
        expect(sizes, `${id} with ${box}`).toEqual(
          id === 'ParadoxOfMythAndBone'
            ? [
                [10, 10],
                [12, 12],
                [14, 14],
                [15, 15],
              ]
            : [[20], [24], [27], [31]],
        );
      }
    }
  });

  it('splits the cards of Paradox of Myth and Bone, and only them, into two equal decks', async () => {
    const { nemesisCards } = await catalogPromise;
    const inHalf = (half: string) => nemesisCards.filter((card) => card.half === half);
    expect(inHalf('myth')).toHaveLength(15);
    expect(inHalf('bone')).toHaveLength(15);
    for (const { nemesisId, half } of nemesisCards) {
      expect(half !== undefined).toBe(nemesisId === 'ParadoxOfMythAndBone');
    }
  });

  it('marks the effect of every power, and writes no heading by hand', async () => {
    const { nemesisCards } = await catalogPromise;
    for (const { id, type, power, text } of nemesisCards) {
      expect(power !== undefined, id).toBe(type === 'power');
      for (const words of LANGUAGES.map((language) => localize(text, language))) {
        const effects = words.split('\n').filter((line) => line.startsWith('{power} '));
        expect(effects, id).toHaveLength(type === 'power' ? 1 : 0);
        expect(words, id).not.toMatch(
          /^\*\*(?:To Discard|Immediately|Power|Pour défausser|Immédiatement|Puissance|Verhindern|Sofort|Zeit|Aby odrzucić|Natychmiast|Moc|廃棄|即時|パワー)/im,
        );
        if (type !== 'power') expect(words, id).not.toContain('{discard}');
        if (type !== 'power' && type !== 'minion') expect(words, id).not.toContain('{immediately}');
      }
    }
  });

  it('gives every minion a starting life, unless its text sets it', async () => {
    const { nemesisCards } = await catalogPromise;
    const withoutLife = nemesisCards.filter((c) => c.type === 'minion' && c.health === undefined);
    expect(
      withoutLife.filter(({ id }) => !id.startsWith('WorldDevourer')).map((c) => c.id),
    ).toEqual(['MaggotEngine', 'Mindguzzler', 'BreedingChamber', 'PupilOfOblivion']);
  });

  it('gives every nemesis card a rule text, except the two minions printed without one', async () => {
    const { nemesisCards } = await catalogPromise;
    expect(nemesisCards.filter(({ text }) => text.en === '').map(({ id }) => id)).toEqual([
      'GuardianBeacon',
      'ProtectiveBeacon',
    ]);
  });

  it('has English text everywhere and French for most card texts', async () => {
    const { cards } = await catalogPromise;
    expect(cards.every((card) => card.name.en && card.text.en)).toBe(true);
    const translated = cards.filter((card) => card.text.fr).length;
    expect(translated / cards.length).toBeGreaterThan(0.9);
  });

  it.each([
    ['fr', ['aeons-end', 'the-depths', 'the-nameless']],
    ['de', ['aeons-end', 'the-depths', 'the-nameless', 'war-eternal', 'legacy', 'the-new-age']],
    ['pl', ['aeons-end', 'the-depths', 'the-nameless', 'war-eternal', 'legacy', 'outcasts']],
    ['ja', ['aeons-end', 'the-depths', 'the-nameless', 'the-outer-dark', 'the-new-age']],
  ] as const)('has every market card and mage of these boxes in %s', async (language, boxes) => {
    const { cards, mages } = await catalogPromise;
    const inBoxes = ({ expansionId }: { expansionId: string }) =>
      boxes.some((box) => box === expansionId);
    const untranslated = [
      ...cards.filter(inBoxes).filter(({ text }) => !text[language]),
      ...mages.filter(inBoxes).filter(({ ability }) => !ability[language]),
    ];
    expect(untranslated.map(({ id }) => id)).toEqual([]);
  });

  it('has the board of every nemesis in every language', async () => {
    const { nemeses } = await catalogPromise;
    for (const nemesis of nemeses) {
      for (const text of boardTexts(nemesis)) {
        const lines = text.en.split('\n').length;
        for (const language of LANGUAGES) {
          expect(text[language]?.split('\n'), `${nemesis.id} in ${language}`).toHaveLength(lines);
        }
      }
    }
    // The boards of these nemeses ask for no preparation.
    expect(nemeses.filter(({ board }) => !board.setup).map(({ id }) => id)).toEqual([
      'ThriceDeadProphet',
      'Bladius',
      'FungalMesh',
      'FateShepherd',
      'MistRevealed',
    ]);
  });

  it('uses only the documented text markup', async () => {
    const { cards, mages, starterCards, mageCards, nemeses, nemesisCards } = await catalogPromise;
    const texts = [
      ...[...cards, ...starterCards, ...mageCards, ...nemesisCards].map((card) => card.text),
      ...mages.map((mage) => mage.ability),
      ...nemeses.flatMap(boardTexts),
    ].flatMap((text) => LANGUAGES.map((language) => localize(text, language)));
    for (const text of texts) {
      expect(text).not.toMatch(/<[a-z/]|&[a-z]+;|\(ou\)|\(hr\)/i);
      expect(text).not.toMatch(/\n\n|^\s|\s$/);
      const unknown = text
        .split('\n')
        .map((line) => line.replace(/^\{(?:or|hr)\}$|^\{(?:discard|immediately|power)\} /, ''))
        .filter((line) => /[{}]/.test(line));
      expect(unknown).toEqual([]);
    }
  });
});

describe('JsonCatalogRepository', () => {
  const minimalFile = {
    sources: [],
    expansions: [{ id: 'aeons-end', wave: 1, kind: 'standalone', name: { en: "Aeon's End" } }],
    cards: [],
    mages: [],
    starterCards: [],
    mageCards: [],
    nemeses: [],
    nemesisCards: [],
  };

  it('loads and parses the data once, then returns the same catalogue', async () => {
    const load = vi.fn(() => Promise.resolve(minimalFile));
    const repository = new JsonCatalogRepository(load);

    const first = await repository.read();
    const second = await repository.read();

    expect(second).toBe(first);
    expect(load).toHaveBeenCalledTimes(1);
    expect(first.expansions[0]?.id).toBe('aeons-end');
  });

  it('rejects invalid data', async () => {
    const repository = new JsonCatalogRepository(() => Promise.resolve({ cards: 'none' }));
    await expect(repository.read()).rejects.toThrow(/Invalid card catalogue/);
  });

  it('can retry after a failed load', async () => {
    const load = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(minimalFile);
    const repository = new JsonCatalogRepository(load);

    await expect(repository.read()).rejects.toThrow('offline');
    await expect(repository.read()).resolves.toMatchObject({ expansions: [{ id: 'aeons-end' }] });
    expect(load).toHaveBeenCalledTimes(2);
  });

  describe('in another language', () => {
    const parts: Partial<Record<Language, unknown>> = {
      en: minimalFile,
      de: { expansions: { 0: { name: 'Äonenende' } } },
      ja: { expansions: { 0: { name: 'イーオンズ・エンド' } } },
    };
    const names = ({ expansions }: Catalog) => expansions[0]?.name;

    it('loads English and the language once, at the same time', async () => {
      const load = vi.fn((language: Language) => Promise.resolve(parts[language]));
      const repository = new JsonCatalogRepository(load);

      const reading = repository.readIn('de');
      expect(load.mock.calls).toEqual([['en'], ['de']]);
      expect(names(await reading)).toEqual({ en: "Aeon's End", de: 'Äonenende' });

      expect(await repository.readIn('de')).toBe(await reading);
      expect(await repository.readIn('en')).toBe(await reading);
      expect(await repository.read()).toBe(await reading);
      expect(load).toHaveBeenCalledTimes(2);
    });

    it('keeps every language asked for, even at the same time', async () => {
      const repository = new JsonCatalogRepository((language) => Promise.resolve(parts[language]));
      await Promise.all([repository.read(), repository.readIn('de'), repository.readIn('ja')]);
      expect(names(await repository.read())).toEqual({
        en: "Aeon's End",
        de: 'Äonenende',
        ja: 'イーオンズ・エンド',
      });
    });

    it('stays as it was when a language cannot be loaded, and can retry', async () => {
      let online = false;
      const repository = new JsonCatalogRepository((language) =>
        language === 'en' || online
          ? Promise.resolve(parts[language])
          : Promise.reject(new Error('offline')),
      );
      await expect(repository.readIn('de')).rejects.toThrow('offline');
      expect(names(await repository.read())).toEqual({ en: "Aeon's End" });

      online = true;
      expect(names(await repository.readIn('de'))).toEqual({ en: "Aeon's End", de: 'Äonenende' });
    });
  });
});
