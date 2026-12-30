import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from '../Sheet';
import { GainMarket, type GainMarketProps } from './GainMarket';

interface GainSheetProps extends GainMarketProps {
  /** Who gains the cards. */
  seat: number;
  onClose: () => void;
}

/** A mage gains cards of the market, on a phone. It stays open, to gain several in a row. */
export function GainSheet({ seat, onClose, ...market }: GainSheetProps) {
  const t = useMessages();
  return (
    <Sheet title={format(t.play.gaining, { n: seat + 1 })} onClose={onClose} tall>
      <GainMarket {...market} />
    </Sheet>
  );
}
