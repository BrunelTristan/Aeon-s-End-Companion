import type { SideBoard } from '@domain/catalog/Nemesis';
import { useLocalize } from '@presentation/state/useLocalize';
import { Tooltip } from '../Tooltip';
import { useHold } from '../useHold';
import { NEMESIS_TOKEN_LOOKS } from './nemesisTokenLooks';
import { SideBoardPicture } from './SideBoardPicture';
import type { ShownNemesisToken } from './useNemesisToken';

interface SideBoardButtonProps {
  board: SideBoard;
  token: ShownNemesisToken;
  onOpen: () => void;
}

/** A small picture of the side board, beside the tokens on a wide screen. A tap opens the board. */
export function SideBoardButton({ board, token: { look, count }, onOpen }: SideBoardButtonProps) {
  const name = useLocalize()(board.name);
  const { held, handlers } = useHold(onOpen);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={name}
      {...handlers}
      className={`group relative flex h-15 shrink-0 items-center justify-center border px-1.25 select-none [-webkit-touch-callout:none] hover:bg-green-900 ${NEMESIS_TOKEN_LOOKS[look]}`}
    >
      <SideBoardPicture lines={board.lines} tokens={count} />
      <Tooltip
        text={name}
        held={held}
        className="top-full right-auto! left-0 z-10 mt-1.5 whitespace-nowrap"
      />
    </button>
  );
}
