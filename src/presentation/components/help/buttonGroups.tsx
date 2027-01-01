import type { ReactNode } from 'react';
import { changeBreach, startBreach, type Breach } from '@domain/battle/Breach';
import type { Messages } from '@presentation/i18n/en';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BackInPlayIcon,
  BanIcon,
  CardsIcon,
  CheckIcon,
  ChargeIcon,
  ChevronDownIcon,
  DestroyIcon,
  DiceIcon,
  DiscardIcon,
  ExtraPileIcon,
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
import { CostBadge } from '../CostBadge';
import type { CardPlace } from '../placeLooks';
import { BreachRing } from '../play/BreachRing';
import { EXTRA_PILE_LOOK } from '../play/extraPileLooks';
import { NEMESIS_TOKEN_LOOKS } from '../play/nemesisTokenLooks';
import { SideBoardPicture } from '../play/SideBoardPicture';
import { SIDE_PILE_LOOK } from '../play/sidePileLooks';

export type Device = 'phone' | 'tablet' | 'computer';

interface GuideEntryBase {
  text: keyof Messages['help']['buttons'];
  /** Drawn like the real button. */
  icon: ReactNode;
  /** Only shown while the app holds these cards. */
  needs?: 'mageCards' | 'nemesisCards';
  /** The devices that show it; all of them by default. */
  on?: readonly Device[];
}

/**
 * Its frame is either its own, or the colours of the places that have it: it is left out when the app
 * holds the cards of none of them.
 */
export type GuideEntry = GuideEntryBase &
  ({ look: string; places?: never } | { places: readonly CardPlace[]; look?: never });

interface ButtonGroup {
  group: keyof Messages['help']['groups'];
  /** Its buttons say what they do when held or pointed at, and have the colour of their place. */
  isAboutCards?: boolean;
  /** The states of one symbol, side by side above the others. */
  states?: readonly GuideEntry[];
  entries: readonly GuideEntry[];
}

const PLAIN = 'text-slate-200';
const FILLED = 'bg-slate-800 text-slate-200';
/** A ring fills the frame, and its glow goes past it. */
const RING = 'overflow-visible!';
/** Three of them fit in the frame. */
const COST = 'size-5 text-xs leading-none';

const PHONE: readonly Device[] = ['phone'];
const WIDE: readonly Device[] = ['tablet', 'computer'];

const breach = (
  change: (breach: Breach) => Breach = (unchanged) => unchanged,
  spells: readonly string[] = [],
) => {
  const start = startBreach('right', 1);
  return start && <BreachRing breach={change(start)} index={1} spells={spells} />;
};

/**
 * The buttons and symbols without a text of their own. Each symbol is there once, with a general
 * label, even when several places have it. When one changes, or comes to another place or device,
 * change it here too.
 */
export const BUTTON_GROUPS: readonly ButtonGroup[] = [
  {
    group: 'everywhere',
    entries: [
      { text: 'menu', icon: <MenuIcon />, look: PLAIN },
      { text: 'undo', icon: <UndoIcon />, look: PLAIN },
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
      {
        text: 'openClose',
        icon: (
          <>
            <ChevronDownIcon className="size-4.5 -rotate-90" />
            <ChevronDownIcon className="size-4.5 rotate-180" />
          </>
        ),
        look: PLAIN,
      },
      {
        // One circle for each colour: the type of the card.
        text: 'cost',
        icon: (
          <span className="flex w-11 flex-wrap justify-center gap-0.5">
            <CostBadge card={{ type: 'gem', cost: 3 }} className={COST} />
            <CostBadge card={{ type: 'relic', cost: 4 }} className={COST} />
            <CostBadge card={{ type: 'spell', cost: 5 }} className={COST} />
          </span>
        ),
        look: PLAIN,
      },
    ],
  },
  {
    group: 'cards',
    isAboutCards: true,
    entries: [
      { text: 'cards', icon: <CardsIcon />, places: ['mages', 'nemesis'] },
      {
        text: 'market',
        icon: <MarketIcon />,
        look: 'border border-violet-400 bg-violet-900 text-violet-50',
        needs: 'mageCards',
      },
      { text: 'show', icon: <EyeIcon />, places: ['turnOrder', 'mages', 'nemesis'] },
      {
        text: 'hand',
        icon: <HandIcon />,
        places: ['mages', 'corruptions'],
      },
      { text: 'discard', icon: <DiscardIcon />, places: ['turnOrder', 'mages', 'nemesis'] },
      {
        text: 'destroy',
        icon: <DestroyIcon />,
        look: 'border border-rose-800 text-rose-300',
      },
      {
        text: 'top',
        icon: <PileTopIcon />,
        places: ['turnOrder', 'mages', 'nemesis', 'corruptions'],
      },
      { text: 'bottom', icon: <PileBottomIcon />, places: ['turnOrder'] },
      { text: 'shuffle', icon: <ShuffleIcon />, places: ['turnOrder', 'corruptions'] },
      {
        text: 'move',
        icon: (
          <>
            <ArrowUpIcon className="size-4.5" />
            <ArrowDownIcon className="size-4.5" />
          </>
        ),
        places: ['turnOrder', 'nemesis'],
      },
      { text: 'backInPlay', icon: <BackInPlayIcon />, places: ['nemesis'] },
    ],
  },
  {
    group: 'mages',
    states: [
      { text: 'closedBreach', icon: breach(), look: RING },
      {
        text: 'focusedBreach',
        icon: breach((closed) => changeBreach(closed, 'focus')),
        look: RING,
      },
      { text: 'openBreach', icon: breach((closed) => changeBreach(closed, 'open')), look: RING },
      {
        text: 'spellBreach',
        icon: breach((closed) => changeBreach(closed, 'open'), ['']),
        look: RING,
        needs: 'mageCards',
      },
    ],
    entries: [
      {
        text: 'prepOverTwo',
        icon: <LinkIcon className="size-5" />,
        look: 'bg-violet-600 text-white',
        needs: 'mageCards',
      },
      {
        text: 'power',
        icon: <ChargeIcon className="h-6.5 w-4.5" />,
        look: 'border border-violet-700 bg-violet-950 text-violet-300',
      },
    ],
  },
  {
    group: 'nemesis',
    entries: [
      {
        text: 'nemesisTokens',
        icon: (
          <span className="flex text-[28px]">
            <NemesisTokenIcon look="nemesisToken" />
          </span>
        ),
        look: `border ${NEMESIS_TOKEN_LOOKS.nemesisToken}`,
        on: PHONE,
      },
      {
        text: 'sideBoard',
        icon: (
          <SideBoardPicture
            lines={[{ upTo: 3 }, { upTo: 6 }, { upTo: 8, defeat: true }]}
            tokens={5}
          />
        ),
        look: `border ${NEMESIS_TOKEN_LOOKS.husk}`,
        on: WIDE,
      },
      {
        text: 'sidePile',
        icon: <SidePileIcon />,
        look: `border text-teal-300 ${SIDE_PILE_LOOK}`,
        needs: 'mageCards',
      },
      {
        text: 'extraPile',
        icon: <ExtraPileIcon className="text-rose-300" />,
        look: `border ${EXTRA_PILE_LOOK}`,
      },
      { text: 'shield', icon: <ShieldIcon />, look: PLAIN, needs: 'nemesisCards' },
      {
        text: 'resolved',
        icon: <CheckIcon strokeWidth="3.5" />,
        look: 'text-green-300',
        needs: 'nemesisCards',
      },
    ],
  },
  {
    group: 'prepare',
    entries: [
      { text: 'redraw', icon: <DiceIcon />, look: FILLED },
      { text: 'chosen', icon: <LockIcon />, look: 'text-violet-300' },
      { text: 'ban', icon: <BanIcon />, look: FILLED, on: WIDE },
      {
        text: 'ban',
        icon: <BanIcon />,
        look: 'border border-red-900 bg-red-950/60 text-red-200',
        on: PHONE,
      },
    ],
  },
];
