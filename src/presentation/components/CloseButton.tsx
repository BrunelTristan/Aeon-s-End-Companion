import { useMessages } from '@presentation/i18n/useMessages';
import { goBack } from '@presentation/navigation/router';
import { HeaderButton } from './HeaderButton';
import { CloseIcon } from './icons';

/** Closes a screen back to the one it was opened from. */
export function CloseButton() {
  const t = useMessages();
  return (
    <HeaderButton label={t.common.close} side="right" onClick={goBack}>
      <CloseIcon />
    </HeaderButton>
  );
}
