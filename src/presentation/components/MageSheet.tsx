import type { Mage } from '@domain/catalog/Mage';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { MageAbility } from './MageAbility';
import { Sheet } from './Sheet';

/** A mage's title and ability, to read at the table. */
export function MageSheet({ mage, onClose }: { mage: Mage; onClose: () => void }) {
  const name = useLocalize();
  const boxName = useExpansionName();
  const title = name(mage.title);
  return (
    <Sheet
      onClose={onClose}
      title={
        <span>
          <span className="block text-xs font-bold tracking-wider text-slate-400 uppercase">
            {boxName(mage.expansionId)}
          </span>
          <span className="block text-xl">{name(mage.name)}</span>
          {title && <span className="block text-sm font-normal text-slate-300">{title}</span>}
        </span>
      }
    >
      <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100">
        <MageAbility mage={mage} />
      </div>
    </Sheet>
  );
}
