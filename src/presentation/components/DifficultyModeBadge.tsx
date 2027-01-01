import { DEFAULT_DIFFICULTY_MODE, type DifficultyMode } from '@domain/catalog/DifficultyMode';
import { useMessages } from '@presentation/i18n/useMessages';

/** Reminds the players of the difficulty mode of their game. Nothing in normal mode. */
export function DifficultyModeBadge({ mode }: { mode: DifficultyMode }) {
  const t = useMessages();
  if (mode === DEFAULT_DIFFICULTY_MODE) return null;
  return (
    <span className="w-fit shrink-0 rounded-md border border-rose-700 px-1.5 text-[11px] leading-4 font-bold tracking-normal text-rose-200 normal-case">
      {t.difficultyMode[mode]}
    </span>
  );
}
