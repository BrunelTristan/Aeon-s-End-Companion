import type { ReactNode } from 'react';
import type { Messages } from '@presentation/i18n/en';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useComputerScreen, useWideScreen } from '@presentation/state/useWideScreen';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { BUTTON_GROUPS, type Device } from './buttonGroups';

function Entry({ icon, look, text }: { icon: ReactNode; look: string; text: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex w-13 shrink-0 justify-center" aria-hidden="true">
        <span
          className={`flex size-11 items-center justify-center overflow-hidden rounded-[10px] ${look}`}
        >
          {icon}
        </span>
      </span>
      <span className="min-w-0 flex-1 text-sm text-slate-300">{text}</span>
    </li>
  );
}

const hintFor = (device: Device, t: Messages) =>
  device === 'computer' ? t.help.hoverHint : t.help.holdHint;

/** What each button and symbol does. Those that this device does not show are left out. */
export function ButtonGuide() {
  const t = useMessages();
  const wide = useWideScreen();
  const computer = useComputerScreen();
  const mageCards = usePreferencesStore((state) => state.mageCards);
  const device = computer ? 'computer' : wide ? 'tablet' : 'phone';
  return (
    <div className="space-y-5 wide:columns-2 wide:gap-8 min-[1100px]:wide:columns-3">
      {BUTTON_GROUPS.filter(({ needsMageCards }) => !needsMageCards || mageCards).map(
        ({ group, hasTooltips, entries }) => (
          <section key={group} className="wide:break-inside-avoid">
            <h3 className="mb-2 text-sm font-bold text-violet-300">{t.help.groups[group]}</h3>
            {hasTooltips && <p className="mb-2 text-sm text-slate-400">{hintFor(device, t)}</p>}
            <ul className="space-y-2.5">
              {entries
                .filter(
                  ({ on, needsMageCards }) =>
                    (!on || on.includes(device)) && (!needsMageCards || mageCards),
                )
                .map(({ text, values = {}, icon, look }) => (
                  <Entry
                    key={text}
                    icon={icon}
                    look={look}
                    text={format(t.help.buttons[text], values)}
                  />
                ))}
            </ul>
          </section>
        ),
      )}
    </div>
  );
}
