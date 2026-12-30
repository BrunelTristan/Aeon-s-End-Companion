import type { MageState } from '@domain/battle/Battle';
import { castDamage, type Breach, type BreachAction } from '@domain/battle/Breach';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { BreachLabel, DestroyBreachButton, PaidBreachActions } from './BreachActions';
import { breachNumeral } from './breachNumeral';
import { BreachRing } from './BreachRing';
import { CastButton } from './CastButton';
import { SpellPanel } from './SpellPanel';
import type { BreachActions, SeatedMage, SpellActions } from './tableProps';
import { usePreppedSpells, type PreppedSpell } from './usePreppedSpells';
import { useSelectedBreach } from './useSelectedBreach';

interface BreachesProps extends BreachActions, Pick<SpellActions, 'onCastSpell'> {
  seated: SeatedMage;
  /** Preps the spell picked in the hand to this breach; undefined while there is none. */
  onPrep: ((breach: number) => void) | undefined;
}

/*
 * A breach that the mage does not have is not shown: the others keep their number. Nothing can be
 * done with a destroyed one, so its button only stays to keep the place of the keyboard.
 */

/** The names of the spells of a breach, for the text of its ring. */
function useSpellNames(): (spells: readonly PreppedSpell[]) => string[] {
  const localize = useLocalize();
  return (spells) => spells.map(({ card }) => localize(card.name));
}

/** What a breach does on both layouts, and the spells it holds. */
function useBreaches({ seated, onChangeBreach, onCastSpell, onPrep }: BreachesProps) {
  const { seat, mage, state } = seated;
  const { list, selected, toggle, act } = useSelectedBreach();
  const spellsOf = usePreppedSpells(state);
  const castButton = (breach: Breach, index: number, { card, index: place }: PreppedSpell) => (
    <CastButton
      card={card}
      damage={castDamage(mage, breach, index)}
      onCast={() => act(index, () => onCastSpell(seat, index, place))}
    />
  );
  return {
    list,
    // The breaches are all needed while a spell is picked.
    selected: onPrep ? null : selected,
    toggle,
    prep: onPrep && ((index: number) => act(index, () => onPrep(index))),
    spellsOf,
    castButton,
    /** Every spell of a breach with its text. */
    spellPanels: (breach: Breach, index: number) =>
      spellsOf(index).map((spell) => (
        <SpellPanel key={spell.index} card={spell.card} action={castButton(breach, index, spell)} />
      )),
    change: (index: number) => (action: BreachAction) =>
      act(index, () => onChangeBreach(seat, index, action)),
  };
}

/** Small rings only, for a mage who is reduced to one line. Taps go through, to open the mage. */
export function CompactBreaches({ state }: { state: MageState }) {
  const t = useMessages();
  const spellsOf = usePreppedSpells(state);
  const namesOf = useSpellNames();
  return (
    <ul aria-label={t.play.breaches} className="pointer-events-none flex shrink-0 gap-1.25">
      {state.breaches.map(
        (breach, index) =>
          breach && (
            <li key={index}>
              <BreachRing breach={breach} index={index} spells={namesOf(spellsOf(index))} compact />
            </li>
          ),
      )}
    </ul>
  );
}

/** The ring already says them. */
function SpellNames({ names }: { names: readonly string[] }) {
  return (
    <span aria-hidden="true" className="w-full divide-y divide-amber-700">
      {names.map((name, index) => (
        <span
          key={index}
          className="block py-0.5 text-[11px] leading-tight font-bold wrap-break-word hyphens-auto text-amber-200 first:pt-0 last:pb-0 min-[1100px]:wide:text-[13px]"
        >
          {name}
        </span>
      ))}
    </span>
  );
}

/**
 * The breaches of a mage in one row, on a phone or a tablet. A tap on one gives the whole row to its
 * actions and its spells, and another tap on it gives the row back. While a spell is picked in the
 * hand, a tap preps it.
 */
export function BreachRow(props: BreachesProps) {
  const t = useMessages();
  const namesOf = useSpellNames();
  const { list, selected, toggle, prep, spellsOf, spellPanels, change } = useBreaches(props);
  return (
    <ul ref={list} aria-label={t.play.breaches} className="relative flex min-h-19 wide:max-w-90!">
      {props.seated.state.breaches.map((breach, index) => {
        if (!breach) return null;
        const open = selected === index;
        if (selected !== null && !open) return null;
        const names = namesOf(spellsOf(index));
        const target = prep !== undefined && !breach.destroyed;
        const actions = { breach, index, onAction: change(index) };
        return (
          <li
            key={index}
            className={`flex min-w-0 flex-1 ${open ? 'flex-wrap items-center gap-1.5' : ''}`}
          >
            <button
              type="button"
              data-breach={index}
              aria-disabled={breach.destroyed}
              aria-expanded={breach.destroyed || prep ? undefined : open}
              onClick={() => {
                if (breach.destroyed) return;
                if (prep) prep(index);
                else toggle(index);
              }}
              className={`flex min-w-0 flex-col items-center rounded-[10px] text-xs aria-disabled:cursor-default ${open ? 'min-h-13 w-13 shrink-0 justify-center' : 'flex-1 gap-1.5 px-0.5 py-1 not-aria-disabled:hover:bg-slate-800/70'}`}
            >
              <BreachRing breach={breach} index={index} spells={names} target={target} />
              {target ? (
                <span className="leading-tight font-bold text-violet-200">{t.play.prepHere}</span>
              ) : (
                !open &&
                (names.length > 0 ? <SpellNames names={names} /> : <BreachLabel breach={breach} />)
              )}
            </button>
            {open && (
              <>
                {breach.opened ? (
                  <span className="flex-1 text-sm">
                    <BreachLabel breach={breach} />
                  </span>
                ) : (
                  <PaidBreachActions {...actions} />
                )}
                <DestroyBreachButton {...actions} />
                {spellPanels(breach, index)}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The breaches of a mage on a computer, stacked. Focusing, opening and casting are always shown. So
 * is the rest when there is room; otherwise a click on the breach shows it. A click on a breach that
 * holds spells shows their text, and what the closed breach costs.
 */
export function BreachList({ complete, ...props }: BreachesProps & { complete: boolean }) {
  const ring = 'mr-1 flex size-11 shrink-0 items-center justify-center rounded-full';
  const t = useMessages();
  const namesOf = useSpellNames();
  const { list, selected, toggle, prep, spellsOf, castButton, spellPanels, change } =
    useBreaches(props);
  return (
    <ul
      ref={list}
      aria-label={t.play.breaches}
      className="relative flex max-w-90! flex-col gap-2 text-sm"
    >
      {props.seated.state.breaches.map((breach, index) => {
        if (!breach) return null;
        const open = selected === index;
        const closed = !breach.opened && !breach.destroyed;
        const spells = spellsOf(index);
        const holds = spells.length > 0;
        const actions = { breach, index, onAction: change(index) };
        const target = prep !== undefined && !breach.destroyed;
        const shownRing = (
          <BreachRing breach={breach} index={index} spells={namesOf(spells)} target={target} />
        );
        return (
          <li key={index} className="space-y-1.5">
            <div className={`flex items-center gap-1.5 ${open && holds ? 'flex-wrap' : ''}`}>
              {target || (complete && !holds) ? (
                // Takes the focus when the button used disappears.
                <span data-breach={index} tabIndex={-1} className={ring}>
                  {shownRing}
                </span>
              ) : (
                <button
                  type="button"
                  data-breach={index}
                  aria-disabled={breach.destroyed}
                  aria-expanded={breach.destroyed ? undefined : open}
                  onClick={() => {
                    if (!breach.destroyed) toggle(index);
                  }}
                  className={`${ring} not-aria-disabled:hover:bg-slate-800 aria-disabled:cursor-default`}
                >
                  {shownRing}
                </button>
              )}
              {target ? (
                <button
                  type="button"
                  onClick={() => prep(index)}
                  className="min-h-11 flex-1 rounded-[10px] border border-violet-400 bg-violet-900 text-[13px] font-bold text-violet-50 hover:bg-violet-800"
                >
                  {t.play.prepHere}{' '}
                  <span className="sr-only">
                    {format(t.play.thisBreach, { breach: breachNumeral(index) })}
                  </span>
                </button>
              ) : holds && !open ? (
                <div className="min-w-0 flex-1 space-y-1.5">
                  {spells.map((spell) => (
                    <div key={spell.index} className="flex items-center gap-1.5">
                      <span className="min-w-0 flex-1">
                        <SpellNames names={namesOf([spell])} />
                      </span>
                      {castButton(breach, index, spell)}
                    </div>
                  ))}
                </div>
              ) : closed && (holds || !open) ? (
                <PaidBreachActions {...actions} />
              ) : (
                <span className="flex-1">
                  <BreachLabel breach={breach} />
                </span>
              )}
              {!target && !breach.destroyed && (complete || open) && (
                <DestroyBreachButton {...actions} />
              )}
            </div>
            {open && spellPanels(breach, index)}
          </li>
        );
      })}
    </ul>
  );
}
