import type { ReactNode } from 'react';
import { NemesisTokenIcon } from '../icons';
import { CounterBox } from './CounterBox';
import { TokenLifeBadge } from './TokenLifeBadge';
import type { ShownNemesisToken } from './useNemesisToken';

interface NemesisTokenBoxProps {
  token: ShownNemesisToken;
  /** Shown before the box instead of their name; null for nothing. */
  before?: ReactNode;
  onChange: (change: number) => void;
  /** Size of the box. */
  className: string;
  /** Size of the number, as a class. */
  numberSize: string;
}

/** The tokens of the nemesis: their name, then a box to change them like a life total. */
export function NemesisTokenBox({
  token: { name, look, count, limits, life, label },
  before = (
    <span aria-hidden="true" className="text-sm leading-tight font-semibold text-rose-200">
      {name}
    </span>
  ),
  onChange,
  ...size
}: NemesisTokenBoxProps) {
  return (
    <>
      {before}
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
        badge={
          life !== null && (
            <TokenLifeBadge
              life={life}
              className="-top-2 left-full -ml-1 wide:-top-2.5 wide:-ml-2"
            />
          )
        }
        label={label}
      />
    </>
  );
}
