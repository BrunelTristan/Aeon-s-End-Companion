import { currentTier, deckTiers, type NemesisPlay } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { TierBadge } from './TierBadge';

interface NemesisDeckBarProps {
  play: NemesisPlay;
  className?: string;
}

/**
 * The nemesis deck, one tick per card, which keeps its place for the whole game: it is hollow while
 * the card is out of the deck. The tier the game has reached is highlighted.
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
        .filter(({ inDeck }) => inDeck.length > 0)
        .map(({ tier, inDeck }) => (
          <span
            key={tier}
            style={{ flexGrow: inDeck.length }}
            className="flex basis-0 items-center gap-0.5"
          >
            <TierBadge
              tier={tier}
              className={`mr-0.5 ${tier === current ? 'bg-rose-300 text-[#200618]' : inDeck.includes(true) ? 'text-rose-200' : 'text-rose-300/70'}`}
            />
            {inDeck.map((filled, index) => (
              <span
                key={index}
                className={`h-2.5 flex-1 rounded-xs border wide:h-4 ${filled ? (tier === current ? 'border-transparent bg-rose-300' : 'border-transparent bg-rose-700') : 'border-rose-300/35'}`}
              />
            ))}
          </span>
        ))}
    </div>
  );
}
