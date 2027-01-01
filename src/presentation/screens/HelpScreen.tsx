import { CloseButton } from '@presentation/components/CloseButton';
import { ButtonGuide } from '@presentation/components/help/ButtonGuide';
import { HelpTopic } from '@presentation/components/help/HelpTopic';
import { Screen } from '@presentation/components/Screen';
import { useMessages } from '@presentation/i18n/useMessages';
import { usePreferencesStore } from '@presentation/state/preferencesStore';

/** How to prepare and follow a game, and what each button of this device does. */
export function HelpScreen() {
  const t = useMessages();
  const showsMageCards = usePreferencesStore((state) => state.mageCards);
  const showsNemesisCards = usePreferencesStore((state) => state.nemesisCards);
  const { turnOrder, nemesisCards, mageCards, ...topics } = t.help.topics;
  return (
    <Screen title={t.help.title} corner={<CloseButton />}>
      <div className="space-y-2.5 wide:space-y-3">
        <section className="pb-2">
          <h2 className="mb-1.5 font-bold text-slate-50">{t.help.prepareTitle}</h2>
          <ol className="list-decimal space-y-1 pl-5 text-slate-300">
            {t.help.prepareSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <HelpTopic title={t.help.buttonsTitle}>
          <ButtonGuide />
        </HelpTopic>
        <div className="space-y-2.5 wide:grid wide:grid-cols-2 wide:gap-3 wide:space-y-0 min-[1100px]:wide:grid-cols-3">
          {[
            turnOrder,
            ...(showsNemesisCards ? [nemesisCards] : []),
            ...Object.values(topics),
            ...(showsMageCards ? [mageCards] : []),
          ].map(({ title, text }) => (
            <HelpTopic key={title} title={title}>
              <p className="text-slate-300">{text}</p>
            </HelpTopic>
          ))}
        </div>
      </div>
    </Screen>
  );
}
