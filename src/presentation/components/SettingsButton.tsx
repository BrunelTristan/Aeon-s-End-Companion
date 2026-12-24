import { useMessages } from '@presentation/i18n/useMessages';
import { navigate } from '@presentation/navigation/router';
import { HeaderButton } from './HeaderButton';
import { GearIcon } from './icons';

/** Opens Settings, which closes back to the screen it was opened from. */
export function SettingsButton() {
  const t = useMessages();
  return (
    <HeaderButton label={t.settings.title} side="right" onClick={() => navigate('settings')}>
      <GearIcon />
    </HeaderButton>
  );
}
