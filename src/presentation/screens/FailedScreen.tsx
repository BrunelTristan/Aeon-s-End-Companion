import { useMessages } from '@presentation/i18n/useMessages';
import { goBackTo, type Route } from '@presentation/navigation/router';
import { useGameStore } from '@presentation/state/gameStore';

/** The screens that show the game in progress, and fail when it is damaged. */
const GAME_ROUTES: readonly Route[] = ['home', 'game', 'play'];

/**
 * Takes the place of a screen that cannot be displayed. Reloading comes first: the game is only
 * forgotten when the players ask for it.
 */
export function FailedScreen({ route, onRetry }: { route: Route; onRetry: () => void }) {
  const t = useMessages();
  const hasGame = useGameStore(({ setup }) => setup !== null) && GAME_ROUTES.includes(route);
  const forget = useGameStore((state) => state.forget);

  const leave = () => {
    if (hasGame) forget();
    // Another screen replaces this one by itself.
    if (route === 'home') onRetry();
    else goBackTo('home');
  };

  return (
    <main className="m-auto w-full max-w-110 space-y-2.5 px-6">
      <p role="alert" className="pb-3 text-center text-red-200">
        {hasGame ? t.failed.gameText : t.failed.text}
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="min-h-13 w-full rounded-2xl bg-violet-600 px-4 font-bold text-white hover:bg-violet-700"
      >
        {t.failed.reload}
      </button>
      <button
        type="button"
        onClick={leave}
        className="min-h-13 w-full rounded-2xl border border-violet-500 bg-[#1e1537] px-4 font-bold text-violet-100 hover:bg-[#2a1d4d]"
      >
        {hasGame ? t.failed.forgetGame : t.home.menuItem}
      </button>
    </main>
  );
}
