import { useEffect, useState } from 'react';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { Collection } from '@domain/collection/Collection';
import { CollectionEditor } from '@presentation/components/CollectionEditor';
import { CloseButton } from '@presentation/components/CloseButton';
import { CostBadge } from '@presentation/components/CostBadge';
import { LanguageSwitch } from '@presentation/components/LanguageSwitch';
import { Screen, Section } from '@presentation/components/Screen';
import { Toggle } from '@presentation/components/Toggle';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useAppDataStore, useCatalog } from '@presentation/state/appDataStore';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { useGameActions } from '@presentation/state/useGameActions';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';

/** Language, cards that the app holds, collection and banned cards. Every change is saved at once. */
export function SettingsScreen() {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const catalog = useCatalog();
  const { saveCollection, getBannedCards, unbanCard } = useDependencies();
  const actions = useGameActions();
  const collection = useAppDataStore((state) => state.collection);
  const setCollection = useAppDataStore((state) => state.setCollection);
  const mageCards = usePreferencesStore((state) => state.mageCards);
  const setMageCards = usePreferencesStore((state) => state.setMageCards);
  const nemesisCards = usePreferencesStore((state) => state.nemesisCards);
  const setNemesisCards = usePreferencesStore((state) => state.setNemesisCards);
  const [banned, setBanned] = useState<readonly SupplyCard[] | null>(null);

  useEffect(() => {
    let active = true;
    void getBannedCards.execute().then((cards) => {
      if (active) setBanned(cards);
    });
    return () => {
      active = false;
    };
    // The catalogue changes with the language, and the names of the cards with it.
  }, [getBannedCards, catalog]);

  const changeCollection = (next: Collection) => {
    setCollection(next);
    actions.forgetChoices();
    void saveCollection.execute(next);
  };

  const unban = async (card: SupplyCard) => {
    await unbanCard.execute(card.id);
    setBanned(await getBannedCards.execute());
  };

  return (
    <Screen title={t.settings.title} corner={<CloseButton />}>
      <div className="space-y-6">
        <Section title={t.language.label}>
          <div className="wide:w-72">
            <LanguageSwitch />
          </div>
        </Section>

        <Section title={t.settings.atTheTable}>
          <div className="space-y-2 wide:max-w-150">
            <Toggle
              label={t.settings.mageCards}
              description={t.settings.mageCardsHint}
              on={mageCards}
              onChange={setMageCards}
            />
            <Toggle
              label={t.settings.nemesisCards}
              description={t.settings.nemesisCardsHint}
              on={nemesisCards}
              onChange={setNemesisCards}
            />
          </div>
        </Section>

        <Section title={t.collection.title}>
          <CollectionEditor
            expansions={catalog.expansions}
            collection={collection}
            onChange={changeCollection}
          />
        </Section>

        <Section title={t.settings.bannedCards}>
          {banned?.length === 0 && (
            <p className="text-sm text-slate-400">{t.settings.noBannedCards}</p>
          )}
          {banned && banned.length > 0 && (
            <ul className="space-y-2 wide:grid wide:grid-cols-2 wide:gap-3 wide:space-y-0 xl:wide:grid-cols-3">
              {banned.map((card) => (
                <li
                  key={card.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 py-1 pr-1 pl-3"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-slate-100">{name(card.name)}</span>
                    <span className="flex items-center gap-1.25 text-xs text-slate-400">
                      {t.cardType[card.type]}{' '}
                      <CostBadge card={card} className="size-4.25 text-[11px] leading-none" />{' '}
                      <span className="min-w-0">· {boxName(card.expansionId)}</span>
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={format(t.settings.unbanLabel, { name: name(card.name) })}
                    onClick={() => void unban(card)}
                    className="min-h-11 shrink-0 rounded-xl border border-slate-700 px-3 text-sm font-semibold text-slate-200"
                  >
                    {t.settings.unban}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </Screen>
  );
}
