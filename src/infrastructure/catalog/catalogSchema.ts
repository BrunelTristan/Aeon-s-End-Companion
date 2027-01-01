import { z } from 'zod';
import type { Catalog } from '@domain/catalog/Catalog';
import { BREACH_POSITIONS } from '@domain/catalog/Mage';
import { MAGE_CARD_TYPES } from '@domain/catalog/MageCard';
import {
  EXTRA_PILE_TYPES,
  NEMESIS_TOKEN_SYMBOLS,
  SIDE_DECK_TYPES,
  SIDE_DESTROY_PLACES,
  SIDE_PILE_TYPES,
} from '@domain/catalog/Nemesis';
import {
  DECK_BOTTOM_RULES,
  NEMESIS_CARD_TYPES,
  NEMESIS_DECK_CARD_TYPES,
  NEMESIS_DECK_HALVES,
  PILE_EFFECTS,
} from '@domain/catalog/NemesisCard';
import { CARD_TYPES } from '@domain/catalog/SupplyCard';
import type { Language } from '@domain/shared/Language';

/**
 * Ids are stable keys saved on the device. They come from the upstream data verbatim, where a few
 * contain spaces (e.g. "Frozen Light"): letters, digits, inner spaces and a few separators.
 */
const id = z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9 _:'-]*[A-Za-z0-9])?$/, 'Invalid id');

const text = z.string().min(1);

const translation = text.optional();

/** One optional text per language other than English. */
const translations: Record<Exclude<Language, 'en'>, typeof translation> = {
  fr: translation,
  de: translation,
  pl: translation,
  ja: translation,
};

/** A text that must exist in English; its translations are optional. */
const localizedText = z.strictObject({ en: text, ...translations });

/** Same, but the English text may be empty: some mages have no title, and two minions no rule text. */
const localizedOptionalText = z.strictObject({ en: z.string(), ...translations });

const sourceSchema = z.strictObject({
  name: text,
  url: z.url(),
  licence: text,
  commit: z.string().regex(/^[0-9a-f]{40}$/, 'Invalid commit'),
});

const expansionSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Expansion ids are kebab-case'),
  wave: z.int().min(1),
  kind: z.enum(['standalone', 'expansion']),
  name: localizedText,
});

const supplyCardSchema = z.strictObject({
  id,
  expansionId: id,
  type: z.enum(CARD_TYPES),
  cost: z.int().min(0),
  name: localizedText,
  text: localizedText,
  touchesTwoBreaches: z.boolean().optional(),
  revealsEveryDeck: z.boolean().optional(),
});

const starterCardSchema = supplyCardSchema.omit({
  expansionId: true,
  touchesTwoBreaches: true,
  revealsEveryDeck: true,
});

const marketCardSchema = supplyCardSchema.refine(
  ({ type, touchesTwoBreaches }) => !touchesTwoBreaches || type === 'spell',
  { message: 'Only spells can touch two breaches', path: ['touchesTwoBreaches'] },
);

const breachPosition = z.enum(BREACH_POSITIONS);

const startingBreachSchema = z.union([
  z.literal(['none', 'open']),
  breachPosition,
  z
    .strictObject({ position: breachPosition, openCosts: z.array(z.int().positive()) })
    .refine(
      ({ position, openCosts }) =>
        openCosts.length === BREACH_POSITIONS.length - BREACH_POSITIONS.indexOf(position),
      { message: 'One cost per position, from the starting one', path: ['openCosts'] },
    ),
]);

/** The usual breach I starts open: a closed one is special, and says its costs. */
const firstBreachSchema = startingBreachSchema.refine(
  (breach) => !BREACH_POSITIONS.some((position) => position === breach),
  { message: 'A closed breach I needs its costs' },
);

const castDamage = z.int().min(0);

/** Every mage starts with 5 cards in hand and 5 in the deck. */
const startingCards = z.array(id).length(5);

const mageSchema = z.strictObject({
  id,
  expansionId: id,
  name: localizedText,
  title: localizedOptionalText,
  abilityName: localizedText,
  ability: localizedText,
  charges: z.int().min(0),
  breaches: z
    .tuple([firstBreachSchema, startingBreachSchema, startingBreachSchema, startingBreachSchema])
    .refine((breaches) => breaches.some((breach) => breach !== 'none'), {
      message: 'Every mage has a breach',
    }),
  castDamages: z.tuple([castDamage, castDamage, castDamage, castDamage]).optional(),
  startingHand: startingCards,
  startingDeck: startingCards,
});

const mageCardSchema = z
  .strictObject({
    id,
    mageIds: z.array(id).min(1),
    type: z.enum(MAGE_CARD_TYPES),
    side: z.boolean().optional(),
    name: localizedText,
    text: localizedText,
    cost: z.int().min(0).optional(),
    health: z.int().positive().optional(),
    level: z.int().positive().optional(),
  })
  .refine(({ mageIds }) => new Set(mageIds).size === mageIds.length, {
    message: 'A mage is listed twice',
    path: ['mageIds'],
  })
  .refine(({ type, side }) => side || CARD_TYPES.some((t) => t === type), {
    message: 'Mages only start with gems, relics and spells',
    path: ['side'],
  })
  .refine(({ type, cost }) => (type === 'minion' || type === 'treasure') === (cost === undefined), {
    message: 'Every card but minions and treasures has a cost',
    path: ['cost'],
  })
  .refine(({ type, health }) => (type === 'minion') === (health !== undefined), {
    message: 'Minions, and only them, have a life',
    path: ['health'],
  })
  .refine(({ type, level }) => (type === 'treasure') === (level !== undefined), {
    message: 'Treasures, and only them, have a level',
    path: ['level'],
  });

const tokenCount = z.int().min(0);

const sideBoardSchema = z
  .strictObject({
    name: localizedText,
    rule: localizedText,
    range: localizedText,
    lines: z
      .array(
        z.strictObject({
          upTo: z.int().min(0),
          text: localizedText,
          effect: z
            .union([
              z.strictObject({
                tokens: z.int().refine((change) => change !== 0),
                label: localizedText,
              }),
              z.strictObject({ graveholdDamage: z.int().positive() }),
            ])
            .optional(),
          defeat: z.literal(true).optional(),
        }),
      )
      .min(1),
  })
  .refine(({ range }) => Object.values(range).every((text) => text?.includes('{range}') ?? true), {
    message: 'The name of a range says where the range goes',
    path: ['range'],
  })
  .refine(({ lines }) => lines.every(({ upTo }, index) => upTo > (lines[index - 1]?.upTo ?? -1)), {
    message: 'Lines go from the fewest tokens to the most',
    path: ['lines'],
  });

const nemesisSchema = z
  .strictObject({
    id,
    expansionId: id,
    name: localizedText,
    difficulty: z.int().min(1).max(10),
    health: z.int().positive().optional(),
    board: z.strictObject({
      unleash: localizedText,
      rules: localizedText,
      increasedDifficulty: localizedText,
      setup: localizedText.optional(),
    }),
    token: z
      .strictObject({
        name: localizedText.optional(),
        symbol: z.enum(NEMESIS_TOKEN_SYMBOLS).optional(),
        start: z.union([tokenCount, z.tuple([tokenCount, tokenCount, tokenCount, tokenCount])]),
        min: z.int().positive().optional(),
        max: z.int().positive().optional(),
      })
      .refine(
        ({ start, min = 0, max = Infinity }) =>
          [start].flat().every((count) => count >= min && count <= max),
        { message: 'A nemesis starts with a number of tokens within its limits', path: ['start'] },
      )
      .optional(),
    sideBoard: sideBoardSchema.optional(),
    sideDeck: z
      .strictObject({
        type: z.enum(SIDE_DECK_TYPES),
        from: z.int().positive(),
        tokensLost: z.strictObject({
          normal: z.int().positive(),
          expert: z.int().positive(),
        }),
      })
      .optional(),
    sidePile: z
      .strictObject({
        type: z.enum(SIDE_PILE_TYPES),
        emptyDamage: z.int().positive(),
        destroyedTo: z.strictObject({
          normal: z.enum(SIDE_DESTROY_PLACES),
          expert: z.enum(SIDE_DESTROY_PLACES),
        }),
      })
      .optional(),
    extraPile: z
      .strictObject({
        type: z.enum(EXTRA_PILE_TYPES),
        startsWith: z.enum(CARD_TYPES),
        moreCards: z.strictObject({ normal: z.int().min(0), expert: z.int().min(0) }),
        emptyDamage: z.int().positive(),
      })
      .optional(),
  })
  .refine(({ token, sideDeck }) => !sideDeck || token, {
    message: 'A nemesis with a side deck collects tokens',
    path: ['sideDeck'],
  })
  .refine(({ token, sideBoard }) => !sideBoard || token?.max === sideBoard.lines.at(-1)?.upTo, {
    message: 'A side board has one space for each token that its nemesis can have',
    path: ['sideBoard'],
  });

const nemesisCardSchema = z
  .strictObject({
    id,
    expansionId: id,
    nemesisId: id.optional(),
    type: z.enum(NEMESIS_CARD_TYPES),
    tier: z.literal([0, 1, 2, 3]),
    half: z.enum(NEMESIS_DECK_HALVES).optional(),
    upgraded: z.boolean().optional(),
    pileEffect: z.enum(PILE_EFFECTS).optional(),
    toDeckBottom: z.enum(DECK_BOTTOM_RULES).optional(),
    sideDraws: z.int().positive().optional(),
    tokenLife: z.int().positive().optional(),
    name: localizedText,
    text: localizedOptionalText,
    health: z.int().positive().optional(),
    shield: z.int().positive().optional(),
    power: z.int().positive().optional(),
    cost: z.int().min(0).optional(),
    playerCount: z.int().min(1).max(4).optional(),
  })
  .refine(({ tier, type }) => tier === 0 || NEMESIS_DECK_CARD_TYPES.some((t) => t === type), {
    message: 'Only attacks, minions and powers go in a nemesis deck',
    path: ['type'],
  })
  .refine(({ tier, nemesisId }) => tier !== 0 || nemesisId !== undefined, {
    message: 'A side card belongs to a nemesis',
    path: ['nemesisId'],
  })
  .refine(({ upgraded, nemesisId }) => !upgraded || nemesisId === undefined, {
    message: 'Only basic cards can be upgraded',
    path: ['upgraded'],
  })
  .refine(({ type, power }) => (type === 'power') === (power !== undefined), {
    message: 'Powers, and only them, have a number of power tokens',
    path: ['power'],
  });

/** The bundled catalogue file: the data, plus where it came from (kept for attribution). */
export const catalogFileSchema = z
  .strictObject({
    sources: z.array(sourceSchema),
    expansions: z.array(expansionSchema).min(1),
    cards: z.array(marketCardSchema),
    mages: z.array(mageSchema),
    starterCards: z.array(starterCardSchema),
    mageCards: z.array(mageCardSchema),
    nemeses: z.array(nemesisSchema),
    nemesisCards: z.array(nemesisCardSchema),
  })
  .superRefine((file, context) => {
    const expansionIds = new Set<string>();
    file.expansions.forEach((expansion, index) => {
      if (expansionIds.has(expansion.id)) {
        context.addIssue({
          code: 'custom',
          message: `Duplicate expansion id "${expansion.id}"`,
          path: ['expansions', index, 'id'],
        });
      }
      expansionIds.add(expansion.id);
    });

    for (const list of ['cards', 'mages', 'nemeses', 'nemesisCards'] as const) {
      const ids = new Set<string>();
      file[list].forEach((item, index) => {
        if (ids.has(item.id)) {
          context.addIssue({
            code: 'custom',
            message: `Duplicate id "${item.id}"`,
            path: [list, index, 'id'],
          });
        }
        ids.add(item.id);
        if (!expansionIds.has(item.expansionId)) {
          context.addIssue({
            code: 'custom',
            message: `Unknown expansion "${item.expansionId}"`,
            path: [list, index, 'expansionId'],
          });
        }
      });
    }

    const mageIds = new Set(file.mages.map((mage) => mage.id));
    const mageCardIds = new Set<string>();
    file.mageCards.forEach((card, index) => {
      if (mageCardIds.has(card.id)) {
        context.addIssue({
          code: 'custom',
          message: `Duplicate id "${card.id}"`,
          path: ['mageCards', index, 'id'],
        });
      }
      mageCardIds.add(card.id);
      card.mageIds.forEach((mageId, position) => {
        if (mageIds.has(mageId)) return;
        context.addIssue({
          code: 'custom',
          message: `Unknown mage "${mageId}"`,
          path: ['mageCards', index, 'mageIds', position],
        });
      });
    });

    const starterIds = new Set(file.starterCards.map((card) => card.id));
    const ownCards = new Map(file.mageCards.map((card) => [card.id, card]));
    file.mages.forEach((mage, index) => {
      for (const zone of ['startingHand', 'startingDeck'] as const) {
        mage[zone].forEach((cardId, position) => {
          const own = ownCards.get(cardId);
          if (starterIds.has(cardId) || (own && !own.side && own.mageIds.includes(mage.id))) return;
          context.addIssue({
            code: 'custom',
            message: `"${mage.id}" cannot start with "${cardId}"`,
            path: ['mages', index, zone, position],
          });
        });
      }
    });

    const nemeses = new Map(file.nemeses.map((nemesis) => [nemesis.id, nemesis]));
    file.nemesisCards.forEach(({ nemesisId, expansionId }, index) => {
      if (nemesisId === undefined) return;
      const nemesis = nemeses.get(nemesisId);
      if (nemesis?.expansionId === expansionId) return;
      context.addIssue({
        code: 'custom',
        message: nemesis
          ? `"${nemesisId}" is in another box, "${nemesis.expansionId}"`
          : `Unknown nemesis "${nemesisId}"`,
        path: ['nemesisCards', index, 'nemesisId'],
      });
    });
  });

/**
 * Validates the catalogue file and maps it to the domain. Throws a readable error when it is invalid.
 * Only for the build and the tests (scripts/catalogByLanguage.ts): the app gets checked data.
 */
export function parseCatalog(data: unknown): Catalog {
  const result = catalogFileSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid card catalogue:\n${z.prettifyError(result.error)}`);
  }
  const { expansions, cards, mages, starterCards, mageCards, nemeses, nemesisCards } = result.data;
  return { expansions, cards, mages, starterCards, mageCards, nemeses, nemesisCards };
}
