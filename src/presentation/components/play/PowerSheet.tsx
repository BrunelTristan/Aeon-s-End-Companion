import type { Mage } from '@domain/catalog/Mage';
import { useLocalize } from '@presentation/state/useLocalize';
import { CardText } from '../CardText';
import { Sheet } from '../Sheet';

/** The text of a mage's power, opened from its name on a phone. */
export function PowerSheet({ mage, onClose }: { mage: Mage; onClose: () => void }) {
  const localize = useLocalize();
  return (
    <Sheet title={localize(mage.abilityName)} onClose={onClose}>
      <CardText text={localize(mage.ability)} />
    </Sheet>
  );
}
