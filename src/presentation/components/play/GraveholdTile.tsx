import { GRAVEHOLD_LIFE } from '@domain/battle/Battle';
import graveholdPicture from '@presentation/assets/gravehold.webp';
import { useMessages } from '@presentation/i18n/useMessages';
import { SplitCounter } from './SplitCounter';

interface GraveholdTileProps {
  life: number;
  onChange: (change: number) => void;
  className: string;
}

/** Gravehold's life over its picture. */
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
      <SplitCounter
        name={name}
        value={life}
        max={GRAVEHOLD_LIFE}
        onChange={onChange}
        className="text-[26px] text-shadow-[0_0_6px_#000,0_1px_3px_#000] wide:text-4xl min-[1100px]:wide:text-5xl"
      />
    </section>
  );
}
