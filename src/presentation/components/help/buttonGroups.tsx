import type { ReactNode } from 'react';
import { UNDO_LIMIT } from '@domain/battle/BattleHistory';
import { changeBreach, startBreach, type Breach } from '@domain/battle/Breach';
import type { Messages } from '@presentation/i18n/en';
import { CARD_STYLES } from '../cardStyles';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BanIcon,
  CardsIcon,
  CheckIcon,
  ChargeIcon,
  ChevronDownIcon,
  DestroyIcon,
  DiceIcon,
  DiscardIcon,
  EyeIcon,
  HandIcon,
  LinkIcon,
  LockIcon,
  MarketIcon,
  MenuIcon,
  NemesisTokenIcon,
  PileBottomIcon,
  PileTopIcon,
  ShieldIcon,
  ShuffleIcon,
  SidePileIcon,
  UndoIcon,
} from '../icons';
import { BreachRing } from '../play/BreachRing';
import { NEMESIS_TOKEN_LOOKS } from '../play/nemesisTokenLooks';
import { PlayerNumber } from '../play/PlayerNumber';
import { SIDE_PILE_LOOK, SUFFER_LOOK } from '../play/sidePileLooks';

export type Device = 'phone' | 'tablet' | 'computer';

interface GuideEntry {
  text: keyof Messages['help']['buttons'];
  /** Fills the placeholders of the text. */
  values?: Readonly<Record<string, string | number>>;
  /** Drawn like the real button. */
  icon: ReactNode;
  /** The frame around it, if the button has one. */
  look: string;
  /** Only shown while the app holds the cards of the mages. */
  needsMageCards?: boolean;
  /** The devices that show it; all of them by default. */
  on?: readonly Device[];
}

interface ButtonGroup {
  group: keyof Messages['help']['groups'];
  /** Its buttons say what they do when held or pointed at. */
  hasTooltips?: boolean;
  /** Only shown while the app holds the cards of the mages. */
  needsMageCards?: boolean;
  entries: readonly GuideEntry[];
}

const BUTTON = 'border border-slate-600 text-slate-200';
const PLAIN = 'text-slate-200';
/** A ring fills the frame, and its glow goes past it. */
const RING = 'overflow-visible!';

const PHONE: readonly Device[] = ['phone'];
const WIDE: readonly Device[] = ['tablet', 'computer'];

const example = (
  index: number,
  change: (breach: Breach) => Breach = (breach) => breach,
  spells: readonly string[] = [],
) => {
  const breach = startBreach('right', index);
  return breach && <BreachRing breach={change(breach)} index={index} spells={spells} />;
};

const pile = (
  <span className="flex size-full flex-col text-center leading-none font-extrabold">
    <span className={`py-1 text-xs ${CARD_STYLES.gem.badge}`}>3</span>
    <span className="flex flex-1 items-center justify-center text-white">7</span>
  </span>
);

/**
 * The buttons and symbols without a text of their own, by place in the app. When one changes, or
 * comes to another device, change it here too.
 */
export const BUTTON_GROUPS: readonly ButtonGroup[] = [
  {
    group: 'everywhere',
    entries: [
      { text: 'menu', icon: <MenuIcon />, look: PLAIN },
      { text: 'undo', values: { n: UNDO_LIMIT }, icon: <UndoIcon />, look: PLAIN },
      {
        text: 'counter',
        icon: (
          <span className="flex w-full justify-between px-1.5 text-xl font-bold">
            <span>−</span>
            <span>+</span>
          </span>
        ),
        look: 'border border-slate-600 bg-slate-800 text-white',
      },
    ],
  },
  {
    group: 'mages',
    entries: [
      {
        text: 'otherMage',
        icon: <PlayerNumber seat={1} className="size-7 rounded-md" />,
        look: BUTTON,
        on: PHONE,
      },
      {
        text: 'closeMage',
        icon: <ChevronDownIcon className="size-5 rotate-180" />,
        look: PLAIN,
        on: PHONE,
      },
      { text: 'breach', icon: example(1), look: RING, on: ['phone', 'tablet'] },
      { text: 'breachComputer', icon: example(1), look: RING, on: ['computer'] },
      {
        text: 'focusedBreach',
        icon: example(1, (breach) => changeBreach(breach, 'focus')),
        look: RING,
      },
      {
        text: 'openBreach',
        icon: example(1, (breach) => changeBreach(breach, 'open')),
        look: RING,
      },
      {
        text: 'spellBreach',
        icon: example(1, (breach) => changeBreach(breach, 'open'), ['']),
        look: RING,
        needsMageCards: true,
      },
      {
        text: 'destroyBreach',
        icon: <DestroyIcon />,
        look: 'border border-rose-800 text-rose-300',
      },
      {
        text: 'power',
        icon: <ChargeIcon className="h-6.5 w-4.5" />,
        look: 'border border-violet-700 bg-violet-950 text-violet-300',
      },
      {
        text: 'ability',
        icon: <ChevronDownIcon className="size-5 -rotate-90" />,
        look: 'text-violet-300',
      },
      {
        text: 'handSpell',
        icon: <span className={`text-lg font-bold ${CARD_STYLES.spell.accent}`}>2</span>,
        look: `border ${CARD_STYLES.spell.tile}`,
        needsMageCards: true,
      },
      {
        text: 'prepOverTwo',
        icon: <LinkIcon className="size-5" />,
        look: 'bg-violet-600 text-white',
        needsMageCards: true,
      },
      {
        text: 'handCard',
        icon: <span className={`text-lg font-bold ${CARD_STYLES.gem.accent}`}>2</span>,
        look: `border ${CARD_STYLES.gem.tile}`,
        needsMageCards: true,
      },
      {
        text: 'mageDeck',
        icon: <CardsIcon className="size-5" />,
        look: 'border border-slate-600 bg-slate-800 text-slate-100',
        needsMageCards: true,
      },
      {
        text: 'gainCard',
        icon: <MarketIcon className="size-5" />,
        look: 'border border-violet-400 bg-violet-900 text-violet-50',
        needsMageCards: true,
      },
    ],
  },
  {
    group: 'mageCards',
    needsMageCards: true,
    hasTooltips: true,
    entries: [
      {
        text: 'lookAtMageCard',
        icon: <EyeIcon />,
        look: 'border border-violet-600 text-violet-300',
      },
      { text: 'discardMageCard', icon: <DiscardIcon />, look: BUTTON },
      { text: 'takeBack', icon: <HandIcon />, look: BUTTON },
      {
        text: 'destroyMageCard',
        icon: <DestroyIcon />,
        look: 'border border-rose-800 text-rose-300',
      },
    ],
  },
  {
    group: 'nemesis',
    entries: [
      {
        text: 'nemesisTokens',
        icon: (
          <span className="flex items-center gap-0.5 text-lg font-bold">
            <NemesisTokenIcon look="nemesisToken" />2
          </span>
        ),
        look: `border text-white ${NEMESIS_TOKEN_LOOKS.nemesisToken}`,
        on: PHONE,
      },
      {
        text: 'sidePile',
        icon: (
          <span className="flex items-center gap-0.5 text-lg font-bold">
            <SidePileIcon className="size-4.5 text-teal-300" />8
          </span>
        ),
        look: `border text-white ${SIDE_PILE_LOOK}`,
        needsMageCards: true,
      },
      {
        text: 'emptySidePile',
        icon: <span className="text-lg font-bold">−2</span>,
        look: `border ${SUFFER_LOOK}`,
        needsMageCards: true,
      },
      {
        text: 'nemesisCards',
        icon: (
          <span className="flex items-center gap-0.5 font-bold">
            <CardsIcon className="size-4.5" />4
          </span>
        ),
        look: 'border border-rose-800 bg-[#3b0a22] text-rose-100',
      },
      { text: 'shield', icon: <ShieldIcon />, look: PLAIN },
      { text: 'resolved', icon: <CheckIcon strokeWidth="3.5" />, look: 'text-green-300' },
    ],
  },
  {
    group: 'sidePile',
    needsMageCards: true,
    hasTooltips: true,
    entries: [
      {
        text: 'sideCardOnDeck',
        icon: <PileTopIcon />,
        look: `border text-teal-200 ${SIDE_PILE_LOOK}`,
      },
      {
        text: 'sideCardShuffled',
        icon: <ShuffleIcon />,
        look: `border text-teal-200 ${SIDE_PILE_LOOK}`,
      },
      {
        text: 'sideCardInHand',
        icon: <HandIcon />,
        look: `border text-teal-200 ${SIDE_PILE_LOOK}`,
      },
    ],
  },
  {
    group: 'piles',
    hasTooltips: true,
    entries: [
      { text: 'show', icon: <EyeIcon />, look: 'border border-violet-600 text-violet-300' },
      { text: 'moveUp', icon: <ArrowUpIcon />, look: BUTTON },
      { text: 'moveDown', icon: <ArrowDownIcon />, look: BUTTON },
      { text: 'discard', icon: <DestroyIcon />, look: BUTTON },
      { text: 'top', icon: <PileTopIcon />, look: BUTTON },
      { text: 'bottom', icon: <PileBottomIcon />, look: BUTTON },
      { text: 'shuffle', icon: <ShuffleIcon />, look: BUTTON },
      { text: 'putBack', icon: <UndoIcon />, look: BUTTON },
    ],
  },
  {
    group: 'market',
    entries: [
      { text: 'marketStrip', icon: pile, look: CARD_STYLES.gem.tile, on: PHONE },
      {
        text: 'marketCard',
        icon: (
          <span
            className={`flex size-6 items-center justify-center rounded-full text-sm font-extrabold ${CARD_STYLES.gem.badge}`}
          >
            3
          </span>
        ),
        look: `border ${CARD_STYLES.gem.tile}`,
        on: WIDE,
      },
    ],
  },
  {
    group: 'prepare',
    entries: [
      { text: 'redraw', icon: <DiceIcon />, look: 'bg-slate-800 text-slate-200' },
      { text: 'chosen', icon: <LockIcon />, look: 'text-violet-300' },
      { text: 'ban', icon: <BanIcon />, look: 'bg-slate-800 text-slate-200', on: WIDE },
      {
        text: 'banPhone',
        icon: <BanIcon />,
        look: 'border border-red-900 bg-red-950/60 text-red-200',
        on: PHONE,
      },
    ],
  },
];
