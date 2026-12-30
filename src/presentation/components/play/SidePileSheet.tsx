import { useState, type ReactNode } from 'react';
import { SIDE_GAIN_PLACES, type SideGainPlace } from '@domain/battle/Battle';
import type { SidePile } from '@domain/battle/SidePile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { IconButton } from '../IconButton';
import { HandIcon, PileTopIcon, ShuffleIcon } from '../icons';
import { PLACE_LOOKS } from '../placeLooks';
import { Sheet } from '../Sheet';
import { PlayerNumber } from './PlayerNumber';
import { SUFFER_LOOK } from './sidePileLooks';
import type { SeatedMage } from './tableProps';

interface SidePileSheetProps {
  pile: SidePile;
  mages: readonly SeatedMage[];
  /** What the last action was; null when no action is left to undo. */
  lastAction: string | null;
  onGain: (seat: number, place: SideGainPlace) => void;
  /** Gravehold suffers damage instead of a card to gain. */
  onSufferEmpty: () => void;
  onClose: () => void;
}

const PLACE_ICONS: Readonly<Record<SideGainPlace, ReactNode>> = {
  deck: <PileTopIcon />,
  shuffled: <ShuffleIcon />,
  hand: <HandIcon />,
};

/**
 * Gives the side cards of the nemesis to the mages, one per tap. It stays open for the cards that
 * give several. Once the pile is empty, one button deals the damage that replaces each of them.
 */
export function SidePileSheet({
  pile: { rule, cards },
  mages,
  lastAction,
  onGain,
  onSufferEmpty,
  onClose,
}: SidePileSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  /** The last action is one of this window. */
  const [acted, setActed] = useState(false);
  const words = t.sidePile[rule.type];
  const title = cards.length > 0 ? format(words.count, { n: cards.length }) : words.empty;

  return (
    <Sheet title={title} onClose={onClose}>
      {/* Keeps room for two lines on a phone, so that the buttons never move under the finger. */}
      <p
        aria-live="polite"
        className="mb-1.5 min-h-9 text-sm leading-tight font-semibold text-teal-200 wide:min-h-6"
      >
        {acted && lastAction}
        {/* Two gains in a row can have the same text: the number makes a screen reader say both. */}
        {acted && <span className="sr-only"> {title}</span>}
      </p>
      {cards.length > 0 ? (
        <>
          <ul className="space-y-2">
            {mages.map(({ seat, mage }) => {
              const name = localize(mage.name);
              return (
                <li
                  key={seat}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-700 py-1 pr-1.5 pl-2.5"
                >
                  <PlayerNumber seat={seat} className="size-7 rounded-md text-[17px]" />
                  <h3 className="min-w-0 flex-1 leading-tight font-bold wrap-break-word text-slate-50">
                    {name}
                  </h3>
                  <div className="flex gap-2">
                    {SIDE_GAIN_PLACES.map((place) => (
                      <IconButton
                        key={place}
                        tooltip={t.play.sideGainPlace[place]}
                        label={format(t.play.cardAction, {
                          action: t.play.sideGainPlace[place],
                          card: name,
                        })}
                        icon={PLACE_ICONS[place]}
                        className={`enabled:hover:bg-teal-900 ${PLACE_LOOKS.corruptions}`}
                        onClick={() => {
                          setActed(true);
                          onGain(seat, place);
                        }}
                      />
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
            {SIDE_GAIN_PLACES.map((place) => (
              <li key={place} className="flex items-center gap-2.5">
                <span className="text-teal-200">{PLACE_ICONS[place]}</span>
                {place === 'shuffled' ? t.play.sideGainShuffledHint : t.play.sideGainPlace[place]}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <button
          type="button"
          onClick={() => {
            setActed(true);
            onSufferEmpty();
          }}
          className={`min-h-15 w-full rounded-xl border px-3 py-2 font-bold ${SUFFER_LOOK}`}
        >
          {format(t.play.graveholdSuffers, { n: rule.emptyDamage })}{' '}
          <span className="block text-sm font-semibold">{words.insteadOf}</span>
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="mt-4 min-h-12 w-full rounded-xl bg-violet-600 px-4 font-bold text-white hover:bg-violet-500"
      >
        {t.play.done}
      </button>
    </Sheet>
  );
}
