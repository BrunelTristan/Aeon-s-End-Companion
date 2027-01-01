import type { SVGProps } from 'react';

/** Stroke icons, decorative: the control that holds one carries the accessible name. */
function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/**
 * The game's aether rune, sized and aligned to sit in a line of text. Unlike the stroke icons it
 * stands for a word, so it carries its own accessible name.
 */
export function AetherIcon({ label }: { label: string }) {
  return (
    <svg
      viewBox="322 322 390 390"
      role="img"
      aria-label={label}
      fill="currentColor"
      className="inline-block size-[1.15em] align-[-0.22em]"
    >
      <path d="M498 328C590 328 664 392 688 470C695 494 691 514 681 528C668 480 626 404 536 392H498Z" />
      <path d="M536 698C444 698 370 638 346 562C339 538 343 518 353 504C366 552 408 626 498 638H536Z" />
      <rect x="498" y="328" width="38" height="370" />
      <circle cx="517" cy="517" r="35" />
    </svg>
  );
}

export const DiceIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
  </Icon>
);

export const LockIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
);

export const ChevronDownIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

export const ChevronLeftIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="m15 18-6-6 6-6" />
  </Icon>
);

export const CloseIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);

export const BanIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m5.6 5.6 12.8 12.8" />
  </Icon>
);

export const GearIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="3" />
    <path d="M10.2 4.8L10.4 1.8L13.6 1.8L13.8 4.8L15.8 5.7L18.1 3.7L20.3 5.9L18.3 8.2L19.2 10.2L22.2 10.4L22.2 13.6L19.2 13.8L18.3 15.8L20.3 18.1L18.1 20.3L15.8 18.3L13.8 19.2L13.6 22.2L10.4 22.2L10.2 19.2L8.2 18.3L5.9 20.3L3.7 18.1L5.7 15.8L4.8 13.8L1.8 13.6L1.8 10.4L4.8 10.2L5.7 8.2L3.7 5.9L5.9 3.7L8.2 5.7Z" />
  </Icon>
);

export const MenuIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Icon>
);

export const HelpIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.2 9.2a2.9 2.9 0 1 1 4.3 2.6c-.9.5-1.5 1.1-1.5 2.2M12 17.2v.1" />
  </Icon>
);

export const InfoIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v5.5M12 7.4v.1" />
  </Icon>
);

/** The GitHub mark. */
export const GitHubIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon fill="currentColor" stroke="none" {...props}>
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </Icon>
);

export const BulbIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4" />
  </Icon>
);

export const CheckIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="m4 13 5 5L20 6" />
  </Icon>
);

export const ShieldIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon fill="currentColor" {...props}>
    <path d="M12 3 4.5 6v5.5c0 4.5 3 7.8 7.5 9.5 4.5-1.7 7.5-5 7.5-9.5V6z" />
  </Icon>
);

/** A charge of a mage's power, filled once gained. The only place that draws the symbol. */
export const ChargeIcon = ({
  filled = true,
  className,
}: {
  filled?: boolean;
  className: string;
}) => (
  <Icon
    viewBox="0 0 14 20"
    fill={filled ? 'currentColor' : 'none'}
    strokeWidth="1.6"
    className={className}
  >
    <path d="M8.5 1 1.5 11.5H6L5 19l7.5-11H8z" />
  </Icon>
);

/** Placeholders. The colour of a symbol goes with the one of its box, in nemesisTokenLooks.ts. */
const NEMESIS_TOKEN_SYMBOLS = {
  nemesisToken: {
    color: 'text-pink-300',
    path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  },
  fury: {
    color: 'text-orange-300',
    path: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-10z',
  },
  husk: {
    color: 'text-green-300',
    path: 'M11 3 4 8l7 3.5zM13 3v8.5L20 8zM4 10v5l7 6v-7.5zM20 10l-7 3.5V21l7-6z',
  },
} as const;

/** The token of a nemesis, as tall as the text around it. The only place that draws the symbols. */
export const NemesisTokenIcon = ({ look }: { look: keyof typeof NEMESIS_TOKEN_SYMBOLS }) => (
  <Icon
    width="0.7em"
    height="0.7em"
    fill="currentColor"
    fillRule="evenodd"
    stroke="none"
    className={`shrink-0 ${NEMESIS_TOKEN_SYMBOLS[look].color}`}
  >
    <path d={NEMESIS_TOKEN_SYMBOLS[look].path} />
  </Icon>
);

/** The side cards that a nemesis gives to the players: a mask. A placeholder, like the tokens. */
export const SidePileIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M4 5c5-2 11-2 16 0 0 8-3 14-8 16C7 19 4 13 4 5zM7.5 10l3 1M16.5 10l-3 1M9.5 15.5c1.5-1 3.5-1 5 0" />
  </Icon>
);

/** The cards that a nemesis takes from the market: the fangs of an open mouth. */
export const ExtraPileIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon fill="currentColor" stroke="none" {...props}>
    <path d="M2 3C8 1 16 1 22 3c0 3.8-1 7-2.9 10-1.6-2-2.4-4-2.7-6.5L14.2 9 12 6.3 9.8 9 7.6 6.5C7.3 9 6.5 11 4.9 13 3 10 2 6.8 2 3zM3.5 21.3C9 23 15 23 20.5 21.3c0-2.8-.8-5.3-2.4-7.6-1.4 1.6-2.1 3.1-2.4 5L13.8 16.8 12 19 10.2 16.8 8.3 18.7C8 16.8 7.3 15.3 5.9 13.7 4.3 16 3.5 18.5 3.5 21.3z" />
  </Icon>
);

/** Destroying a breach or a card. A placeholder, and the only place that draws the symbol. */
export const DestroyIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </Icon>
);

export const UndoIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4" />
  </Icon>
);

export const HomeIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6" />
  </Icon>
);

/** Life. Sized by the text around it. */
export const HeartIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon
    width="0.5em"
    height="0.5em"
    fill="currentColor"
    stroke="none"
    className="text-red-500"
    {...props}
  >
    <path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z" />
  </Icon>
);

export const BoxIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="m12 3 9 5v8l-9 5-9-5V8z" />
  </Icon>
);

/** A pile of cards. */
export const CardsIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="4" y="3" width="12" height="15" rx="2" />
    <path d="M8 21h10a2 2 0 0 0 2-2V7" />
  </Icon>
);

/** A market stall: a mage gains a card of the market. */
export const MarketIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M5 11v9h14v-9M3 9.5 5 4h14l2 5.5M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-4.5h4V20" />
  </Icon>
);

/** Joining two breaches with one spell. */
export const LinkIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8" />
  </Icon>
);

/** Discarding any card: it goes down to a pile. A destroyed card is gone: see DestroyIcon. */
export const DiscardIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
    <path d="M12 7.5v9M8.7 13.2l3.3 3.3 3.3-3.3" />
  </Icon>
);

/** Putting a discarded card back into play: the opposite of DiscardIcon. */
export const BackInPlayIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
    <path d="M12 16.5v-9M8.7 10.8 12 7.5l3.3 3.3" />
  </Icon>
);

/** Cards held in hand. */
export const HandIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="m3.5 8.5 4.6-1.7 4.3 11.8-4.6 1.7zM10.5 5h5.2v11.5M17.8 7l3 1.1-3.6 10" />
  </Icon>
);

export const EyeIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

export const ArrowUpIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M12 20V4M5.5 10.5 12 4l6.5 6.5" />
  </Icon>
);

export const ArrowDownIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M12 4v16M5.5 13.5 12 20l6.5-6.5" />
  </Icon>
);

/** A pile whose top card is filled: a card goes there. */
export const PileTopIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="4" y="3" width="16" height="6" rx="1.5" fill="currentColor" />
    <path d="M4 14.5h16M4 20h16" />
  </Icon>
);

/** A pile whose bottom card is filled: a card goes there. */
export const PileBottomIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <rect x="4" y="15" width="16" height="6" rx="1.5" fill="currentColor" />
    <path d="M4 4h16M4 9.5h16" />
  </Icon>
);

export const ShuffleIcon = (props: SVGProps<SVGSVGElement>) => (
  <Icon {...props}>
    <path d="M3 7h3.5c2 0 3.3 1 4.4 2.7l2.2 4.6c1.1 1.7 2.4 2.7 4.4 2.7H21M3 17h3.5c1.7 0 2.9-.7 3.9-2M13.6 9c1-1.3 2.2-2 3.9-2H21M18 4l3 3-3 3M18 14l3 3-3 3" />
  </Icon>
);
