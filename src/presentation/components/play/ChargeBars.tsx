import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

interface ChargeBarsProps {
  charges: number;
  max: number;
  /** Size of one bar, as classes. */
  barSize: string;
}

/** One small bar per charge the ability needs; the charges already gained are filled. */
export function ChargeBars({ charges, max, barSize }: ChargeBarsProps) {
  const t = useMessages();
  if (max === 0) return null;
  return (
    <span
      role="img"
      aria-label={format(t.play.charges, { charges, max })}
      className="flex shrink-0 gap-0.75"
    >
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          className={`rounded-[3px] border border-violet-400 ${barSize} ${index < charges ? 'bg-violet-400' : ''}`}
        />
      ))}
    </span>
  );
}
