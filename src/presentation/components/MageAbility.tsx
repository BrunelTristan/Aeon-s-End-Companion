import type { ReactNode } from 'react';
import type { Mage } from '@domain/catalog/Mage';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CardText } from './CardText';

interface MageAbilityProps {
  mage: Mage;
  /** Shown instead of the number of charges the ability needs. */
  charges?: ReactNode;
}

/** A mage's ability: name, charges and text. */
export function MageAbility({ mage, charges }: MageAbilityProps) {
  const t = useMessages();
  const name = useLocalize();
  return (
    <>
      <p className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <strong>{name(mage.abilityName)}</strong>
        {charges ??
          (mage.charges > 0 && (
            <span className="shrink-0 text-xs text-violet-300">
              {format(t.game.charges, { charges: mage.charges })}
            </span>
          ))}
      </p>
      <CardText text={name(mage.ability)} />
    </>
  );
}
