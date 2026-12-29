import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

/** Stands for the cards of a pile that are not shown. */
export function HiddenCardsGap({ count }: { count: number }) {
  const t = useMessages();
  return (
    <li className="flex min-h-7 items-center gap-2.5 pl-18 text-[13px] text-slate-400">
      <span aria-hidden="true" className="text-[11px] tracking-[2px]">
        •••
      </span>
      {count === 1 ? t.play.oneHiddenCard : format(t.play.hiddenCards, { n: count })}
    </li>
  );
}
