import type { DifficultyMode } from '@domain/catalog/DifficultyMode';
import type { Nemesis } from '@domain/catalog/Nemesis';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CardText } from './CardText';
import { DifficultyModeBadge } from './DifficultyModeBadge';
import { Sheet } from './Sheet';

interface NemesisBoardSheetProps {
  nemesis: Nemesis;
  /** The increased difficulty stands out when it applies, and is dimmed otherwise. */
  mode: DifficultyMode;
  /** Only useful before the game starts. */
  withSetup?: boolean;
  onClose: () => void;
}

/** What is printed on the board of a nemesis, opened from its name. */
export function NemesisBoardSheet({
  nemesis,
  mode,
  withSetup = false,
  onClose,
}: NemesisBoardSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  const harder = mode !== 'normal';
  const { unleash, rules, increasedDifficulty, setup } = nemesis.board;
  return (
    <Sheet title={localize(nemesis.name)} onClose={onClose}>
      <div className="space-y-4 text-slate-200">
        {withSetup && setup && (
          <section>
            <h3 className="mb-1 text-sm font-bold text-rose-300">{t.board.setup}</h3>
            <CardText text={localize(setup)} />
          </section>
        )}
        <section className="rounded-xl border border-rose-700 bg-[#3b0a22] px-3 py-2.5 text-rose-100 *:text-base">
          <h3 className="mb-1 font-bold text-rose-300">{t.board.unleash}</h3>
          <CardText text={localize(unleash)} />
        </section>
        <section>
          <h3 className="mb-1 text-sm font-bold text-rose-300">{t.board.rules}</h3>
          <CardText text={localize(rules)} />
        </section>
        {/* Out of the way in normal mode, where it does not apply. */}
        <section
          className={
            harder
              ? 'rounded-xl border border-rose-700 px-3 py-2.5'
              : 'border-t border-slate-800 pt-3 text-slate-400 *:text-xs'
          }
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <h3 className={harder ? 'text-sm font-bold text-rose-300' : 'font-semibold'}>
              {t.board.increasedDifficulty}
            </h3>
            <DifficultyModeBadge mode={mode} />
          </div>
          <CardText text={localize(increasedDifficulty)} />
        </section>
      </div>
    </Sheet>
  );
}
