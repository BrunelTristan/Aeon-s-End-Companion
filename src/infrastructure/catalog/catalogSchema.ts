import { z } from '@infrastructure/shared/zod';
import type { Catalog } from '@domain/catalog/Catalog';
import {
  NEMESIS_CARD_TYPES,
  NEMESIS_DECK_CARD_TYPES,
  NEMESIS_DECK_HALVES,
} from '@domain/catalog/NemesisCard';
import { CARD_TYPES } from '@domain/catalog/SupplyCard';

/**
 * Ids are stable keys saved on the device. They come from the upstream data verbatim, where a few
 * contain spaces (e.g. "Frozen Light"): letters, digits, inner spaces and a few separators.
 */
const id = z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9 _:'-]*[A-Za-z0-9])?$/, 'Invalid id');

const text = z.string().min(1);

/** A text that must exist in English; a French translation is optional. */
const localizedText = z.strictObject({ en: text, fr: text.optional() });

/** Same, but the English text may be empty: some mages have no title, and two minions no rule text. */
const localizedOptionalText = z.strictObject({ en: z.string(), fr: text.optional() });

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
});

const mageSchema = z.strictObject({
  id,
  expansionId: id,
  name: localizedText,
  title: localizedOptionalText,
  abilityName: localizedText,
  ability: localizedText,
  charges: z.int().min(0),
});

const nemesisSchema = z.strictObject({
  id,
  expansionId: id,
  name: localizedText,
  difficulty: z.int().min(1).max(10),
  health: z.int().positive().optional(),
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
    cards: z.array(supplyCardSchema),
    mages: z.array(mageSchema),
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

/** Validates the catalogue file and maps it to the domain. Throws a readable error when it is invalid. */
export function parseCatalog(data: unknown): Catalog {
  const result = catalogFileSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid card catalogue:\n${z.prettifyError(result.error)}`);
  }
  const { expansions, cards, mages, nemeses, nemesisCards } = result.data;
  return { expansions, cards, mages, nemeses, nemesisCards };
}
