import { currentTier, deckTiers, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

/** The tiers as printed on the back of the cards. */
const NUMERALS = { 1: 'I', 2: 'II', 3: 'III' } as const;

interface NemesisDeckBarProps {
  play: NemesisPlay;
  className?: string;
}

/**
 * The nemesis deck, one tick per card: drawn cards are hollow, and the tier the game has reached is
 * highlighted.
 */
export function NemesisDeckBar({ play, className = '' }: NemesisDeckBarProps) {
  const t = useMessages();
  const current = currentTier(play);
  const count = play.deck.length;
  const left = count === 1 ? t.play.cardLeft : format(t.play.cardsLeft, { n: count });
  const label =
    current && count > 0 ? format(t.play.nemesisDeck, { tier: current, left }) : t.play.emptyDeck;

  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-center gap-2 wide:gap-2.5 ${className}`}
    >
      {deckTiers(play)
        .filter(({ total }) => total > 0)
        .map(({ tier, total, left: tierLeft }) => (
          <span
            key={tier}
            style={{ flexGrow: total }}
            className="flex basis-0 items-center gap-0.5"
          >
            <strong
              className={`mr-0.5 flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-[5px] px-0.75 text-xs ${tier === current ? 'bg-rose-300 text-[#200618]' : tierLeft > 0 ? 'text-rose-200' : 'text-rose-300/70'}`}
            >
              {NUMERALS[tier]}
            </strong>
            {Array.from({ length: total }, (_, index) => (
              <span
                key={index}
                className={`h-2.5 flex-1 rounded-xs wide:h-4 ${index < total - tierLeft ? 'border border-rose-300/35' : tier === current ? 'bg-rose-300' : 'bg-rose-700'}`}
              />
            ))}
          </span>
        ))}
    </div>
  );
}
