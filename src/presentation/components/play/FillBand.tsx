import { useMessages } from '@presentation/i18n/useMessages';
import { FillMarket, type FillMarketProps } from './FillMarket';
import { MarketModeBand } from './MarketModeBand';

interface FillBandProps extends FillMarketProps {
  /** Changes each time it is opened. */
  session: unknown;
  onClose: () => void;
}

/** The market band while its cards go to the extra pile, on a wide screen. */
export function FillBand({ session, onClose, ...market }: FillBandProps) {
  const t = useMessages();
  return (
    <MarketModeBand
      look="nemesis"
      title={t.extraPile[market.extraPile.rule.type].fillCards}
      session={session}
      lastAction={market.lastFill}
      onClose={onClose}
    >
      {(line) => <FillMarket {...market} {...line} />}
    </MarketModeBand>
  );
}
