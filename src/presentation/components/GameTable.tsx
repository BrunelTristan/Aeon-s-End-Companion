import type { GameSetup } from '@domain/setup/GameSetup';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { DifficultyModeBadge } from './DifficultyModeBadge';
import { MageAbility } from './MageAbility';
import { MAGE_COLUMNS } from './mageColumns';
import { MarketCard } from './MarketCard';
import { NemesisNameButton } from './NemesisNameButton';
import { RedrawControl } from './RedrawControl';

interface GameTableProps {
  setup: GameSetup;
  busy: boolean;
  onOpenNemesis: () => void;
  onRedrawNemesis: () => void;
  onRedrawMage: (seat: number) => void;
  onRedrawPile: (index: number) => void;
  onBan: (index: number) => void;
}

/**
 * The drawn game on a wide screen, in three bands: what the players face, who they are, and what
 * they buy. Every card is shown whole.
 */
export function GameTable({
  setup,
  busy,
  onOpenNemesis,
  onRedrawNemesis,
  onRedrawMage,
  onRedrawPile,
  onBan,
}: GameTableProps) {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const { nemesis, mages, market, choices } = setup;
  const figures = [
    { label: t.difficulty.label, value: nemesis.difficulty },
    { label: t.game.healthLabel, value: nemesis.health ?? t.game.specialHealthValue },
  ];

  return (
    <div className="space-y-3">
      <section className="flex items-center gap-5 rounded-xl border border-rose-900 bg-rose-950/40 py-2.5 pr-3 pl-4">
        <div className="relative min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold text-rose-300">{t.prepare.nemesis}</h2>
            <DifficultyModeBadge mode={choices.difficultyMode} />
          </div>
          <h3 className="text-2xl leading-tight font-bold text-rose-100">
            <NemesisNameButton nemesis={nemesis} onOpen={onOpenNemesis} />
          </h3>
          <p className="text-xs text-slate-300">{boxName(nemesis.expansionId)}</p>
        </div>
        <dl className="flex gap-5 text-center">
          {figures.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs text-slate-300">{label}</dt>
              <dd className="text-2xl leading-tight font-extrabold text-slate-50">{value}</dd>
            </div>
          ))}
        </dl>
        <RedrawControl
          chosen={choices.nemesisId !== null}
          label={t.game.redrawNemesis}
          busy={busy}
          onRedraw={onRedrawNemesis}
        />
      </section>

      <section>
        <h2 className="sr-only">{t.prepare.mages}</h2>
        <ul className={`grid grid-cols-2 gap-3 ${MAGE_COLUMNS[choices.playerCount]}`}>
          {mages.map((mage, seat) => {
            const title = name(mage.title);
            return (
              <li
                key={seat}
                className="space-y-1.5 rounded-xl border border-slate-700 bg-slate-900 p-3 text-slate-100"
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">
                      {format(t.prepare.player, { n: seat + 1 })} · {boxName(mage.expansionId)}
                    </p>
                    <h3 className="text-lg leading-snug font-bold text-slate-50">
                      {name(mage.name)}
                    </h3>
                    {title && <p className="text-xs text-slate-300">{title}</p>}
                  </div>
                  <RedrawControl
                    chosen={choices.mageIds[seat] !== null}
                    label={format(t.game.redrawMage, { n: seat + 1 })}
                    busy={busy}
                    onRedraw={() => onRedrawMage(seat)}
                  />
                </div>
                <MageAbility mage={mage} />
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="sr-only">{t.prepare.market}</h2>
        <ul className="grid grid-cols-3 gap-3">
          {/* Keyed by pile, so that the keyboard focus stays in place when a card is replaced. */}
          {market.map(({ card }, index) => (
            <li key={index}>
              <MarketCard
                card={card}
                actions={{
                  busy,
                  onRedraw: () => onRedrawPile(index),
                  onBan: () => onBan(index),
                }}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
