import { NemesisTokenIcon } from '../icons';
import { CounterBox } from './CounterBox';
import type { ShownNemesisToken } from './useNemesisToken';

interface NemesisTokenBoxProps {
  token: ShownNemesisToken;
  onChange: (change: number) => void;
  /** Size of the box. */
  className: string;
  /** Size of the number, as a class. */
  numberSize: string;
}

/** The tokens of the nemesis: their name, then a box to change them like a life total. */
export function NemesisTokenBox({
  token: { name, look, count, limits },
  onChange,
  ...size
}: NemesisTokenBoxProps) {
  return (
    <>
      <span aria-hidden="true" className="text-sm leading-tight font-semibold text-rose-200">
        {name}
      </span>
      <CounterBox
        {...size}
        look={look}
        counter="nemesisTokens"
        name={name}
        value={count}
        min={limits.min}
        max={limits.max}
        onChange={onChange}
        icon={<NemesisTokenIcon look={look} />}
      />
    </>
  );
}
