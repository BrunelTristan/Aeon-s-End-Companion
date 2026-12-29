import { useState } from 'react';
import nemesisPicture from '@presentation/assets/nemesis-attack.webp';
import { GearIcon, HelpIcon, InfoIcon } from '@presentation/components/icons';
import { NewGameSheet } from '@presentation/components/NewGameSheet';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { navigate } from '@presentation/navigation/router';
import { useGameStore } from '@presentation/state/gameStore';
import { useLocalize } from '@presentation/state/useLocalize';

/*
 * The picture is upright, with the nemesis and the city in its lower part. It always shows them
 * whole: a screen wider than high keeps the proportions of a tablet in its middle.
 */
const PICTURE = [
  'absolute inset-x-0 bottom-20 -z-10 w-full max-w-none',
  'mask-[linear-gradient(transparent,black_12%,black_80%,transparent)]',
  'wide:bottom-0 wide:mask-[linear-gradient(transparent,black_12%,black_85%,#0006)]',
  'landscape:wide:mx-auto landscape:wide:w-[70dvh] landscape:wide:mask-intersect',
  'landscape:wide:mask-[linear-gradient(to_right,transparent,black_15%,black_85%,transparent),linear-gradient(black_85%,#0006)]',
].join(' ');

/** The cave at the top of the same picture, which fills both sides of a screen wider than high. */
const CAVE = [
  'absolute inset-0 -z-20 hidden size-full object-cover object-[50%_15%]',
  'mask-[linear-gradient(black_50%,#0005)] landscape:wide:block',
].join(' ');

/** The main page: go on with the game in progress, or start another one. */
export function HomeScreen() {
  const t = useMessages();
  const localize = useLocalize();
  const setup = useGameStore((state) => state.setup);
  const battle = useGameStore((state) => state.battle);
  const [confirming, setConfirming] = useState(false);

  const nemesis = setup ? localize(setup.nemesis.name) : '';
  const players = setup?.mages.length ?? 0;
  const game = setup
    ? format(players === 1 ? t.home.soloGame : t.home.game, { nemesis, players })
    : t.home.noGame;

  const links = [
    { label: t.settings.title, icon: <GearIcon />, route: 'settings' },
    { label: t.help.title, icon: <HelpIcon />, route: 'help' },
    { label: t.about.title, icon: <InfoIcon />, route: 'about' },
  ] as const;

  return (
    <main className="relative isolate flex min-h-0 flex-1 flex-col justify-between gap-8 overflow-x-clip overflow-y-auto">
      <img src={nemesisPicture} alt="" width="841" height="1870" className={CAVE} />
      <img src={nemesisPicture} alt="" width="841" height="1870" className={PICTURE} />
      <h1 className="px-4 pt-10 text-center text-4xl leading-tight font-extrabold text-balance text-violet-200 text-shadow-[0_2px_12px_#020617] wide:pt-20 wide:text-6xl landscape:wide:pt-8">
        {t.app.title}
      </h1>
      <div className="mx-auto w-full max-w-110 space-y-2.5 px-4 pb-3 wide:pb-10">
        <button
          type="button"
          disabled={!setup}
          onClick={() => navigate(battle ? 'play' : 'game')}
          className="min-h-15 w-full rounded-2xl bg-violet-600 px-4 py-2 leading-tight font-bold text-white enabled:hover:bg-violet-700 disabled:cursor-default disabled:bg-slate-800 disabled:text-slate-400"
        >
          {t.home.continue} <span className="mt-0.5 block text-sm font-medium">{game}</span>
        </button>
        <button
          type="button"
          onClick={() => (battle ? setConfirming(true) : navigate('prepare'))}
          className={`min-h-13 w-full rounded-2xl border font-bold ${setup ? 'border-violet-500 bg-[#1e1537] text-violet-100 hover:bg-[#2a1d4d]' : 'border-transparent bg-violet-600 text-white hover:bg-violet-700'}`}
        >
          {t.home.newGame}
        </button>
        <ul className="grid grid-cols-3 gap-2">
          {links.map(({ label, icon, route }) => (
            <li key={route}>
              <button
                type="button"
                onClick={() => navigate(route)}
                className="flex min-h-15 w-full flex-col items-center justify-center gap-1 rounded-2xl text-sm font-semibold text-slate-200 hover:bg-slate-800/70"
              >
                {icon}
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {confirming && (
        <NewGameSheet
          nemesis={nemesis}
          onConfirm={() => navigate('prepare')}
          onClose={() => setConfirming(false)}
        />
      )}
    </main>
  );
}
