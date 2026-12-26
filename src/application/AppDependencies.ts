import type { ActivatePower } from './battle/ActivatePower';
import type { ChangeBreach } from './battle/ChangeBreach';
import type { ChangeCharges } from './battle/ChangeCharges';
import type { ChangeLife } from './battle/ChangeLife';
import type { ChangeNemesisCard } from './battle/ChangeNemesisCard';
import type { DiscardNemesisCard } from './battle/DiscardNemesisCard';
import type { ResolveNemesisCard } from './battle/ResolveNemesisCard';
import type { StartGame } from './battle/StartGame';
import type { GetCatalog } from './catalog/GetCatalog';
import type { GetCollection } from './collection/GetCollection';
import type { SaveCollection } from './collection/SaveCollection';
import type { GetBannedCards } from './market/GetBannedCards';
import type { UnbanCard } from './market/UnbanCard';
import type { BanMarketCard } from './setup/BanMarketCard';
import type { DrawGameSetup } from './setup/DrawGameSetup';
import type { GetSetupChoices } from './setup/GetSetupChoices';
import type { RedrawMage } from './setup/RedrawMage';
import type { RedrawMarketPile } from './setup/RedrawMarketPile';
import type { RedrawNemesis } from './setup/RedrawNemesis';
import type { SaveSetupChoices } from './setup/SaveSetupChoices';
import type { ChoosePlayer } from './turn-order/ChoosePlayer';
import type { DrawTurn } from './turn-order/DrawTurn';

/**
 * Everything the presentation layer may obtain from the composition root.
 * Only ports (interfaces) and use cases belong here, never concrete adapters.
 * Add each new use case or port here, then provide it in src/composition/createDependencies.ts.
 */
export interface AppDependencies {
  readonly getCatalog: GetCatalog;
  readonly getCollection: GetCollection;
  readonly saveCollection: SaveCollection;
  readonly getBannedCards: GetBannedCards;
  readonly unbanCard: UnbanCard;
  readonly getSetupChoices: GetSetupChoices;
  readonly saveSetupChoices: SaveSetupChoices;
  readonly drawGameSetup: DrawGameSetup;
  readonly redrawNemesis: RedrawNemesis;
  readonly redrawMage: RedrawMage;
  readonly redrawMarketPile: RedrawMarketPile;
  readonly banMarketCard: BanMarketCard;
  readonly startGame: StartGame;
  readonly drawTurn: DrawTurn;
  readonly choosePlayer: ChoosePlayer;
  readonly changeLife: ChangeLife;
  readonly changeCharges: ChangeCharges;
  readonly activatePower: ActivatePower;
  readonly changeBreach: ChangeBreach;
  readonly resolveNemesisCard: ResolveNemesisCard;
  readonly changeNemesisCard: ChangeNemesisCard;
  readonly discardNemesisCard: DiscardNemesisCard;
}
