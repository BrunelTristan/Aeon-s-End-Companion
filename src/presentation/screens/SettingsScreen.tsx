import { useEffect, useState } from 'react';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { Collection } from '@domain/collection/Collection';
import { CollectionEditor } from '@presentation/components/CollectionEditor';
import { HeaderButton } from '@presentation/components/HeaderButton';
import { CloseIcon } from '@presentation/components/icons';
import { LanguageSwitch } from '@presentation/components/LanguageSwitch';
import { Screen, Section } from '@presentation/components/Screen';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { goBack } from '@presentation/navigation/router';
import { useAppDataStore, useCatalog } from '@presentation/state/appDataStore';
import { useGameActions } from '@presentation/state/useGameActions';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';

const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? 'dev';

/** Language, collection and banned cards. Every change is saved at once. */
export function SettingsScreen() {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const catalog = useCatalog();
  const { saveCollection, getBannedCards, unbanCard } = useDependencies();
  const actions = useGameActions();
  const collection = useAppDataStore((state) => state.collection);
  const setCollection = useAppDataStore((state) => state.setCollection);
  const [banned, setBanned] = useState<readonly SupplyCard[] | null>(null);

  useEffect(() => {
    let active = true;
    void getBannedCards.execute().then((cards) => {
      if (active) setBanned(cards);
    });
    return () => {
      active = false;
    };
  }, [getBannedCards]);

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
    <Screen
      title={t.settings.title}
      corner={
        <HeaderButton label={t.common.close} side="right" onClick={goBack}>
          <CloseIcon />
        </HeaderButton>
      }
    >
      <div className="space-y-6">
        <Section title={t.language.label}>
          <div className="wide:w-fit">
            <LanguageSwitch />
          </div>
        </Section>

        {collection && (
          <Section title={t.collection.title}>
            <CollectionEditor
              expansions={catalog.expansions}
              collection={collection}
              onChange={changeCollection}
              headingLevel={3}
            />
          </Section>
        )}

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
                    <span className="block text-xs text-slate-400">
                      {t.cardType[card.type]} · {card.cost} · {boxName(card.expansionId)}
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

        <Section title={t.settings.about}>
          <p className="text-sm text-slate-400">{t.settings.credits}</p>
          <p className="text-xs text-slate-500 wide:text-slate-400">
            {t.app.version} {APP_VERSION}
          </p>
        </Section>
      </div>
    </Screen>
  );
}
