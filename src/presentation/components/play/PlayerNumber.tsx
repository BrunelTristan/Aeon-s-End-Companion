import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { playerStyle } from './turnOrderStyles';

/** A player's number, in the colour of their turn order card. */
export function PlayerNumber({ seat, className }: { seat: number; className: string }) {
  const t = useMessages();
  const n = seat + 1;
  return (
    <span
      className={`flex shrink-0 items-center justify-center font-extrabold ${playerStyle(seat)} ${className}`}
    >
      <span aria-hidden="true">{n}</span>
      <span className="sr-only">{format(t.prepare.player, { n })}</span>
    </span>
  );
}
