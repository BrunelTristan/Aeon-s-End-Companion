import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { GainMarket, type GainMarketProps } from './GainMarket';
import { MarketModeBand } from './MarketModeBand';
import { PlayerNumber } from './PlayerNumber';

interface GainBandProps extends GainMarketProps {
  /** Who gains the cards. */
  seat: number;
  onClose: () => void;
}

/** The market band while a mage gains cards, on a wide screen. */
export function GainBand({ seat, onClose, ...market }: GainBandProps) {
  const t = useMessages();
  return (
    <MarketModeBand
      look="mages"
      title={
        <>
          <PlayerNumber seat={seat} className="size-7 rounded-md text-[17px]" />
          {format(t.play.gaining, { n: seat + 1 })}
        </>
      }
      session={seat}
      lastAction={market.gained}
      onClose={onClose}
    >
      {(line) => <GainMarket {...market} {...line} />}
    </MarketModeBand>
  );
}
