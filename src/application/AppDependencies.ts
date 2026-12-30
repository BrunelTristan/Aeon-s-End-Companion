import type { ActivatePower } from './battle/ActivatePower';
import type { ChangeBreach } from './battle/ChangeBreach';
import type { ChangeCharges } from './battle/ChangeCharges';
import type { ChangeLife } from './battle/ChangeLife';
import type { ChangeMarketPile } from './battle/ChangeMarketPile';
import type { ChangeNemesisCard } from './battle/ChangeNemesisCard';
import type { ChangeNemesisTokens } from './battle/ChangeNemesisTokens';
import type { DestroyMageCard } from './battle/DestroyMageCard';
import type { DrawMageCard } from './battle/DrawMageCard';
import type { MoveMageCard } from './battle/MoveMageCard';
import type { RefillHand } from './battle/RefillHand';
import type { DiscardNemesisCard } from './battle/DiscardNemesisCard';
import type { DiscardTopNemesisCard } from './battle/DiscardTopNemesisCard';
import type { LoseSideCardTokens } from './battle/LoseSideCardTokens';
import type { MoveNemesisCard } from './battle/MoveNemesisCard';
import type { PutNemesisCardOnDeck } from './battle/PutNemesisCardOnDeck';
import type { ResolveNemesisCard } from './battle/ResolveNemesisCard';
import type { ReturnNemesisCard } from './battle/ReturnNemesisCard';
import type { ShowNemesisCard } from './battle/ShowNemesisCard';
import type { StartGame } from './battle/StartGame';
import type { UndoAction } from './battle/UndoAction';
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
import type { DiscardTurnCard } from './turn-order/DiscardTurnCard';
import type { DrawTurn } from './turn-order/DrawTurn';
import type { MoveTurnCard } from './turn-order/MoveTurnCard';
import type { ReturnTurnCard } from './turn-order/ReturnTurnCard';
import type { ShowTurnCards } from './turn-order/ShowTurnCards';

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
  readonly showTurnCards: ShowTurnCards;
  readonly moveTurnCard: MoveTurnCard;
  readonly discardTurnCard: DiscardTurnCard;
  readonly returnTurnCard: ReturnTurnCard;
  readonly changeLife: ChangeLife;
  readonly changeMarketPile: ChangeMarketPile;
  readonly changeNemesisTokens: ChangeNemesisTokens;
  readonly loseSideCardTokens: LoseSideCardTokens;
  readonly changeCharges: ChangeCharges;
  readonly activatePower: ActivatePower;
  readonly changeBreach: ChangeBreach;
  readonly moveMageCard: MoveMageCard;
  readonly destroyMageCard: DestroyMageCard;
  readonly drawMageCard: DrawMageCard;
  readonly refillHand: RefillHand;
  readonly resolveNemesisCard: ResolveNemesisCard;
  readonly changeNemesisCard: ChangeNemesisCard;
  readonly discardNemesisCard: DiscardNemesisCard;
  readonly discardTopNemesisCard: DiscardTopNemesisCard;
  readonly returnNemesisCard: ReturnNemesisCard;
  readonly showNemesisCard: ShowNemesisCard;
  readonly moveNemesisCard: MoveNemesisCard;
  readonly putNemesisCardOnDeck: PutNemesisCardOnDeck;
  readonly undoAction: UndoAction;
}
