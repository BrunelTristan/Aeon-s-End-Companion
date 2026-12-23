import { z } from '@infrastructure/shared/zod';
import type { Catalog } from '@domain/catalog/Catalog';
import { CARD_TYPES } from '@domain/catalog/SupplyCard';

/**
 * Ids are stable keys saved on the device. They come from the upstream data verbatim, where a few
 * contain spaces (e.g. "Frozen Light"): letters, digits, inner spaces and a few separators.
 */
const id = z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9 _:'-]*[A-Za-z0-9])?$/, 'Invalid id');

const text = z.string().min(1);

/** A text that must exist in English; a French translation is optional. */
const localizedText = z.strictObject({ en: text, fr: text.optional() });

/** Same, but the English text may be empty (some mages have no printed title in the source data). */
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
  health: z.int().positive(),
});

/** The bundled catalogue file: the data, plus where it came from (kept for attribution). */
export const catalogFileSchema = z
  .strictObject({
    sources: z.array(sourceSchema),
    expansions: z.array(expansionSchema).min(1),
    cards: z.array(supplyCardSchema),
    mages: z.array(mageSchema),
    nemeses: z.array(nemesisSchema),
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

    for (const list of ['cards', 'mages', 'nemeses'] as const) {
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
  });

/** Validates the catalogue file and maps it to the domain. Throws a readable error when it is invalid. */
export function parseCatalog(data: unknown): Catalog {
  const result = catalogFileSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid card catalogue:\n${z.prettifyError(result.error)}`);
  }
  const { expansions, cards, mages, nemeses } = result.data;
  return { expansions, cards, mages, nemeses };
}
