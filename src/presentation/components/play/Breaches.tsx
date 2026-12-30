import type { MageState } from '@domain/battle/Battle';
import {
  adjacentBreaches,
  spellDamage,
  type Breach,
  type BreachAction,
} from '@domain/battle/Breach';
import type { PreppedSpell } from '@domain/battle/MageCards';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { BreachLabel, DestroyBreachButton, PaidBreachActions } from './BreachActions';
import { breachNumeral, pairNumerals } from './breachNumeral';
import { BreachBar, PrepOverTwoButton } from './BreachPair';
import { BreachRing } from './BreachRing';
import { CastButton } from './CastButton';
import { RevealDecksButton } from './RevealDecksButton';
import { SpellName, SpellNames } from './SpellNames';
import { SpellPanel } from './SpellPanel';
import type { BreachActions, SeatedMage, SpellActions } from './tableProps';
import { usePreppedSpells, type HeldSpell } from './usePreppedSpells';
import { useSelectedBreach } from './useSelectedBreach';

interface BreachesProps extends BreachActions, Pick<SpellActions, 'onCastSpell' | 'onRevealDecks'> {
  seated: SeatedMage;
  /** The spell picked in the hand; undefined while there is none. */
  picked:
    | {
        readonly touchesTwoBreaches: boolean;
        readonly onPrep: (breaches: PreppedSpell['breaches']) => void;
      }
    | undefined;
}

/*
 * A breach that the mage does not have is not shown: the others keep their number. Nothing can be
 * done with a destroyed one, so its button only stays to keep the place of the keyboard.
 */

/** The names of the spells of a breach, for the text of its ring. */
function useSpellNames(): (spells: readonly HeldSpell[]) => string[] {
  const localize = useLocalize();
  return (spells) => spells.map(({ card }) => localize(card.name));
}

/** What a breach does on both layouts, and the spells it holds. */
function useBreaches({
  seated,
  onChangeBreach,
  onCastSpell,
  onRevealDecks,
  picked,
}: BreachesProps) {
  const t = useMessages();
  const { seat, mage, state } = seated;
  const { list, selected, toggle, act } = useSelectedBreach();
  const spellsOf = usePreppedSpells(state);
  const pairs = picked?.touchesTwoBreaches ? adjacentBreaches(state.breaches) : [];
  const castButton = (index: number, { card, index: place, breaches }: HeldSpell) => (
    <CastButton
      card={card}
      damage={spellDamage(mage, state.breaches, breaches)}
      onCast={() => act(index, () => onCastSpell(seat, place))}
    />
  );
  const prep = (breaches: PreppedSpell['breaches']) =>
    act(breaches[0], () => picked?.onPrep(breaches));
  return {
    list,
    // The breaches are all needed while a spell is picked.
    selected: picked ? null : selected,
    toggle,
    prep,
    /** The picked spell can go to this breach alone. */
    isTarget: ({ destroyed }: Breach) =>
      picked !== undefined && !picked.touchesTwoBreaches && !destroyed,
    /** The picked spell needs two breaches: a tap on only one does nothing. */
    prepsOverTwo: picked?.touchesTwoBreaches === true,
    /** Preps the picked spell over this breach and the next one, when it can. */
    pairButton: (index: number, direction: 'row' | 'list') => {
      const pair = pairs.find(([first]) => first === index);
      return (
        pair && <PrepOverTwoButton pair={pair} direction={direction} onPrep={() => prep(pair)} />
      );
    },
    spellsOf,
    /** Whether a spell touches this breach and the next one. */
    isJoinedToNext: (index: number) =>
      spellsOf(index).some(({ breaches }) => breaches.length === 2 && breaches[0] === index),
    castButton,
    /** Every spell of a breach with its text. */
    spellPanels: (index: number) =>
      spellsOf(index).map((spell) => {
        const [first, second] = spell.breaches;
        return (
          <SpellPanel
            key={spell.index}
            card={spell.card}
            note={
              second === undefined
                ? undefined
                : format(t.play.onTwoBreaches, pairNumerals([first, second]))
            }
            action={castButton(index, spell)}
            effect={<RevealDecksButton card={spell.card} onReveal={onRevealDecks} />}
          />
        );
      }),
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

/**
 * The breaches of a mage in one row, on a phone or a tablet. A tap on one gives the whole row to its
 * actions and its spells, and another tap on it gives the row back. While a spell is picked in the
 * hand, a tap preps it, between two breaches when it needs both.
 */
export function BreachRow(props: BreachesProps) {
  const t = useMessages();
  const namesOf = useSpellNames();
  const {
    list,
    selected,
    toggle,
    prep,
    isTarget,
    prepsOverTwo,
    pairButton,
    spellsOf,
    isJoinedToNext,
    spellPanels,
    change,
  } = useBreaches(props);
  return (
    <ul ref={list} aria-label={t.play.breaches} className="relative flex min-h-19 wide:max-w-90!">
      {props.seated.state.breaches.map((breach, index) => {
        if (!breach) return null;
        const open = selected === index;
        if (selected !== null && !open) return null;
        const spells = spellsOf(index);
        const target = isTarget(breach);
        const idle = breach.destroyed || prepsOverTwo;
        const actions = { breach, index, onAction: change(index) };
        return (
          <li
            key={index}
            className={`relative flex min-w-0 flex-1 ${open ? 'flex-wrap items-center gap-1.5' : ''}`}
          >
            {!open && isJoinedToNext(index) && <BreachBar direction="row" />}
            <button
              type="button"
              data-breach={index}
              aria-disabled={idle}
              aria-expanded={idle || target ? undefined : open}
              onClick={() => {
                if (idle) return;
                if (target) prep([index]);
                else toggle(index);
              }}
              className={`flex min-w-0 flex-col items-center rounded-[10px] text-xs aria-disabled:cursor-default ${open ? 'min-h-13 w-13 shrink-0 justify-center' : 'flex-1 gap-1.5 px-0.5 py-1 not-aria-disabled:hover:bg-slate-800/70'}`}
            >
              <BreachRing breach={breach} index={index} spells={namesOf(spells)} target={target} />
              {target ? (
                <span className="leading-tight font-bold text-violet-200">{t.play.prepHere}</span>
              ) : (
                !open &&
                !prepsOverTwo &&
                (spells.length > 0 ? (
                  <SpellNames spells={spells} breach={index} />
                ) : (
                  <BreachLabel breach={breach} />
                ))
              )}
            </button>
            {pairButton(index, 'row')}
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
                {spellPanels(index)}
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
 * holds spells shows their text, and what the closed breach costs. A spell over two breaches is
 * beside both, on the line of the first.
 */
export function BreachList({ complete, ...props }: BreachesProps & { complete: boolean }) {
  const ring = 'mr-1 flex size-11 shrink-0 items-center justify-center rounded-full';
  const t = useMessages();
  const namesOf = useSpellNames();
  const {
    list,
    selected,
    toggle,
    prep,
    isTarget,
    prepsOverTwo,
    pairButton,
    spellsOf,
    isJoinedToNext,
    castButton,
    spellPanels,
    change,
  } = useBreaches(props);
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
        const target = isTarget(breach);
        const joined = !open && isJoinedToNext(index);
        // Between its two breaches, unless one of them has more to show.
        const centred =
          joined &&
          selected !== index + 1 &&
          spells.length === 1 &&
          spellsOf(index + 1).length === 1;
        const shownRing = (
          <BreachRing breach={breach} index={index} spells={namesOf(spells)} target={target} />
        );
        return (
          <li key={index} className="space-y-1.5">
            <div
              className={`relative flex min-h-11 items-center gap-1.5 ${open && holds ? 'flex-wrap' : ''}`}
            >
              {joined && <BreachBar direction="list" />}
              {target || prepsOverTwo || (complete && !holds) ? (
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
                  onClick={() => prep([index])}
                  className="min-h-11 flex-1 rounded-[10px] border border-violet-400 bg-violet-900 text-[13px] font-bold text-violet-50 hover:bg-violet-800"
                >
                  {t.play.prepHere}{' '}
                  <span className="sr-only">
                    {format(t.play.thisBreach, { breach: breachNumeral(index) })}
                  </span>
                </button>
              ) : prepsOverTwo ? (
                pairButton(index, 'list')
              ) : holds && !open ? (
                <div className="min-w-0 flex-1 space-y-1.5">
                  {spells
                    .filter(({ breaches: [first] }) => first === index)
                    .map((spell) => (
                      <div
                        key={spell.index}
                        className={`flex items-center gap-1.5 ${centred ? 'relative top-6.5 z-10 pl-2.5 before:absolute before:-inset-y-6.5 before:left-0 before:w-0.5 before:bg-amber-700' : ''}`}
                      >
                        <span className="min-w-0 flex-1">
                          <SpellName spell={spell} />
                        </span>
                        {/* When the second breach is open, the button is beside the text. */}
                        {spell.breaches[1] !== selected && castButton(index, spell)}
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
              {!target && !prepsOverTwo && !breach.destroyed && (complete || open) && (
                <DestroyBreachButton {...actions} />
              )}
            </div>
            {open && spellPanels(index)}
          </li>
        );
      })}
    </ul>
  );
}
