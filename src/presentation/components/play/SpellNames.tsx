import { useLocalize } from '@presentation/state/useLocalize';
import type { HeldSpell } from './usePreppedSpells';

const NAME =
  'block py-0.5 text-[11px] leading-tight font-bold wrap-break-word hyphens-auto text-amber-200 first:pt-0 last:pb-0 min-[1100px]:wide:text-[13px]';

/** The name of one spell, beside its breach. The ring already says it. */
export function SpellName({ spell }: { spell: HeldSpell }) {
  return (
    <span aria-hidden="true" className={NAME}>
      {useLocalize()(spell.card.name)}
    </span>
  );
}

/**
 * The names of the spells of a breach, under its ring. The name of one that touches two breaches is
 * between them: it is written under the first, and only keeps its place under the second.
 */
export function SpellNames({ spells, breach }: { spells: readonly HeldSpell[]; breach: number }) {
  const localize = useLocalize();
  // Those on two breaches come first, to be on the same line under both.
  const ordered = spells.toSorted((one, other) => other.breaches.length - one.breaches.length);
  return (
    <span aria-hidden="true" className="flex w-full flex-col divide-y divide-amber-700">
      {ordered.map(({ card, index, breaches: [first, second] }) => (
        <span
          key={index}
          className={`${NAME} ${
            second === undefined
              ? ''
              : `pointer-events-none relative z-10 w-[calc(200%+4px)] ${first === breach ? 'self-start' : 'invisible self-end'}`
          }`}
        >
          {localize(card.name)}
        </span>
      ))}
    </span>
  );
}
