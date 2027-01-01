import { useMessages } from '@presentation/i18n/useMessages';
import { useComputerScreen, useWideScreen } from '@presentation/state/useWideScreen';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { PLACE_COLORS, type CardPlace } from '../placeLooks';
import { BUTTON_GROUPS, type GuideEntry } from './buttonGroups';
import { SplitBorder } from './SplitBorder';

/** The places that have cards, with the option that turns them off. */
const PLACES: readonly { place: CardPlace; needs?: GuideEntry['needs'] }[] = [
  { place: 'turnOrder' },
  { place: 'mages', needs: 'mageCards' },
  { place: 'nemesis', needs: 'nemesisCards' },
  { place: 'corruptions', needs: 'mageCards' },
];

function Symbol({
  entry: { icon, look, places },
  shown,
}: {
  entry: GuideEntry;
  /** The places that this game has. */
  shown: readonly CardPlace[];
}) {
  return (
    <span className="shrink-0" aria-hidden="true">
      {places ? (
        <SplitBorder places={places.filter((place) => shown.includes(place))}>{icon}</SplitBorder>
      ) : (
        <span
          className={`flex size-11 items-center justify-center overflow-hidden rounded-[10px] ${look}`}
        >
          {icon}
        </span>
      )}
    </span>
  );
}

/** What each button and symbol does. Those that this device does not show are left out. */
export function ButtonGuide() {
  const t = useMessages();
  const wide = useWideScreen();
  const computer = useComputerScreen();
  const inApp = {
    mageCards: usePreferencesStore((state) => state.mageCards),
    nemesisCards: usePreferencesStore((state) => state.nemesisCards),
  };
  const device = computer ? 'computer' : wide ? 'tablet' : 'phone';
  const places = PLACES.filter(({ needs }) => !needs || inApp[needs]).map(({ place }) => place);
  const placeNames: Readonly<Record<CardPlace, string>> = {
    turnOrder: t.play.turnOrder,
    mages: t.help.groups.mages,
    nemesis: t.help.groups.nemesis,
    corruptions: t.sidePile.corruption.name,
  };
  const isShown = ({ on, needs, places: ofEntry }: GuideEntry) =>
    (!on || on.includes(device)) &&
    (!needs || inApp[needs]) &&
    (!ofEntry || ofEntry.some((place) => places.includes(place)));

  return (
    <div className="space-y-5 wide:columns-2 wide:gap-8 min-[1100px]:wide:columns-3">
      {BUTTON_GROUPS.map(({ group, isAboutCards, states, entries }) => (
        <section key={group} className="wide:break-inside-avoid">
          <h3 className="mb-2 text-sm font-bold text-violet-300">{t.help.groups[group]}</h3>
          {isAboutCards && (
            <>
              <p className="text-sm text-slate-400">
                {device === 'computer' ? t.help.hoverHint : t.help.holdHint}
              </p>
              {/* What the colours of the borders mean. */}
              <ul className="mt-1 mb-3 flex flex-wrap gap-x-3 text-sm text-slate-300">
                {places.map((place) => (
                  <li key={place} className="flex items-center gap-1.5">
                    <span
                      className="size-3 rounded-sm"
                      style={{ backgroundColor: PLACE_COLORS[place] }}
                    />
                    {placeNames[place]}
                  </li>
                ))}
              </ul>
            </>
          )}
          {states && (
            <ul className="mb-3 flex gap-1">
              {states.filter(isShown).map((entry) => (
                <li
                  key={entry.text}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center text-xs leading-tight text-slate-300"
                >
                  <Symbol entry={entry} shown={places} />
                  {t.help.buttons[entry.text]}
                </li>
              ))}
            </ul>
          )}
          <ul className="grid grid-cols-2 gap-2.5">
            {entries.filter(isShown).map((entry) => (
              <li key={entry.text} className="flex items-center gap-2.5">
                <Symbol entry={entry} shown={places} />
                <span className="min-w-0 flex-1 text-sm leading-tight wrap-break-word text-slate-300">
                  {t.help.buttons[entry.text]}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
