import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from '../Sheet';
import { FillMarket, type FillMarketProps } from './FillMarket';

/** Cards of the market go to the extra pile, on a phone. It stays open, for several in a row. */
export function FillSheet({ onClose, ...market }: FillMarketProps & { onClose: () => void }) {
  const t = useMessages();
  return (
    <Sheet title={t.extraPile[market.extraPile.rule.type].fillCards} onClose={onClose} tall>
      <FillMarket {...market} />
    </Sheet>
  );
}
