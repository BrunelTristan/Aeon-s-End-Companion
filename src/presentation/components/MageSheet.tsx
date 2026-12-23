import type { Mage } from '@domain/catalog/Mage';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { CardText } from './CardText';
import { Sheet } from './Sheet';

/** A mage's title and ability, to read at the table. */
export function MageSheet({ mage, onClose }: { mage: Mage; onClose: () => void }) {
  const t = useMessages();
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
        <p className="flex items-baseline justify-between gap-2">
          <strong>{name(mage.abilityName)}</strong>
          {mage.charges > 0 && (
            <span className="shrink-0 text-xs text-violet-300">
              {format(t.game.charges, { charges: mage.charges })}
            </span>
          )}
        </p>
        <CardText text={name(mage.ability)} />
      </div>
    </Sheet>
  );
}
