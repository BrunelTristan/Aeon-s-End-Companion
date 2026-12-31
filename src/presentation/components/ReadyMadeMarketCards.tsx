import { useState } from 'react';
import type { Market } from '@domain/market/MarketSolver';
import { useWideScreen } from '@presentation/state/useWideScreen';
import { CardSheet } from './CardSheet';
import { MarketCard } from './MarketCard';
import { MarketCardGrid } from './MarketGrid';

/** The cards of a ready-made market, before the draw: whole on a wide screen, tiles to open on a phone. */
export function ReadyMadeMarketCards({ piles }: { piles: Market }) {
  const wide = useWideScreen();
  const [opened, setOpened] = useState<number | null>(null);
  const pile = opened === null ? undefined : piles[opened];
  if (wide) {
    return (
      <ul className="grid grid-cols-3 gap-3">
        {piles.map(({ card }) => (
          <li key={card.id}>
            <MarketCard card={card} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      <MarketCardGrid market={piles} onOpen={setOpened} />
      {pile && <CardSheet pile={pile} onClose={() => setOpened(null)} />}
    </>
  );
}
