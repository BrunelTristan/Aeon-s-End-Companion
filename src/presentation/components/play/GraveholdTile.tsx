import { GRAVEHOLD_LIFE } from '@domain/battle/Battle';
import graveholdPicture from '@presentation/assets/gravehold.webp';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

interface GraveholdTileProps {
  life: number;
  onChange: (change: number) => void;
  className: string;
}

/** At a limit only the symbol fades: both halves of the picture must keep the same look. */
const HALF =
  'absolute inset-y-0 flex w-1/2 items-center from-slate-950/72 to-transparent to-85% px-2 text-2xl font-bold text-white -outline-offset-2 aria-disabled:cursor-default aria-disabled:text-white/30 aria-disabled:text-shadow-none text-shadow-[0_0_5px_#000] wide:px-3.5 wide:text-3xl';

/** Gravehold's life over its picture: the left half removes life, the right half adds some. */
export function GraveholdTile({ life, onChange, className }: GraveholdTileProps) {
  const t = useMessages();
  const name = t.play.gravehold;
  return (
    <section
      aria-label={name}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#a3a03c] bg-[#17180a] ${className}`}
    >
      <img
        src={graveholdPicture}
        alt=""
        width="640"
        height="320"
        className="absolute inset-0 size-full object-cover brightness-140"
      />
      <button
        type="button"
        aria-label={format(t.play.removeLife, { name })}
        aria-disabled={life <= 0}
        onClick={() => onChange(-1)}
        className={`${HALF} left-0 justify-start bg-linear-to-r`}
      >
        −
      </button>
      <button
        type="button"
        aria-label={format(t.play.addLife, { name })}
        aria-disabled={life >= GRAVEHOLD_LIFE}
        onClick={() => onChange(1)}
        className={`${HALF} right-0 justify-end bg-linear-to-l`}
      >
        +
      </button>
      <strong
        aria-live="polite"
        className="pointer-events-none relative text-[26px] leading-none font-bold text-white text-shadow-[0_0_6px_#000,0_1px_3px_#000] wide:text-5xl"
      >
        {life}
      </strong>
    </section>
  );
}
