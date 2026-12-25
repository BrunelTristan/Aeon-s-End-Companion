import { useMessages } from '@presentation/i18n/useMessages';

/** Keeps the place of the new card, so that nobody forgets it while resolving the others. */
export function NewCardPlaceholder() {
  const t = useMessages();
  return (
    <div className="flex h-full min-h-16 items-center justify-center gap-3 rounded-xl border-2 border-dashed border-rose-700 bg-[#33091f] px-3 py-2">
      <span
        aria-hidden="true"
        className="flex h-10 w-7.5 shrink-0 items-center justify-center rounded-md border-2 border-rose-300 text-lg font-extrabold text-rose-300"
      >
        ?
      </span>
      <div>
        <p className="text-[15px] leading-tight font-bold text-rose-100">{t.play.newCard}</p>
        <p className="text-[13px] text-rose-200">{t.play.newCardHint}</p>
      </div>
    </div>
  );
}
