import type { RandomSource } from '@domain/shared/RandomSource';
import type { AppDependencies } from '@application/AppDependencies';
import { ActivatePower } from '@application/battle/ActivatePower';
import { BuildNemesisDecks } from '@application/battle/BuildNemesisDecks';
import { CastSpell } from '@application/battle/CastSpell';
import { ChangeBreach } from '@application/battle/ChangeBreach';
import { ChangeCharges } from '@application/battle/ChangeCharges';
import { ChangeLife } from '@application/battle/ChangeLife';
import { ChangeMarketPile } from '@application/battle/ChangeMarketPile';
import { ChangeNemesisCard } from '@application/battle/ChangeNemesisCard';
import { ChangeNemesisTokens } from '@application/battle/ChangeNemesisTokens';
import { DiscardNemesisCard } from '@application/battle/DiscardNemesisCard';
import { DiscardTopNemesisCard } from '@application/battle/DiscardTopNemesisCard';
import { DestroyMageCard } from '@application/battle/DestroyMageCard';
import { DrawMageCard } from '@application/battle/DrawMageCard';
import { GainCard } from '@application/battle/GainCard';
import { GainSideCard } from '@application/battle/GainSideCard';
import { LookAtDecks } from '@application/battle/LookAtDecks';
import { LoseSideCardTokens } from '@application/battle/LoseSideCardTokens';
import { MoveGainedCard } from '@application/battle/MoveGainedCard';
import { MoveMageCard } from '@application/battle/MoveMageCard';
import { PrepSpell } from '@application/battle/PrepSpell';
import { MoveNemesisCard } from '@application/battle/MoveNemesisCard';
import { PutNemesisCardOnDeck } from '@application/battle/PutNemesisCardOnDeck';
import { RefillHand } from '@application/battle/RefillHand';
import { ResolveNemesisCard } from '@application/battle/ResolveNemesisCard';
import { ResolveSideBoard } from '@application/battle/ResolveSideBoard';
import { ReturnNemesisCard } from '@application/battle/ReturnNemesisCard';
import { ShowNemesisCard } from '@application/battle/ShowNemesisCard';
import { ShuffleMageDeck } from '@application/battle/ShuffleMageDeck';
import { StartGame } from '@application/battle/StartGame';
import { SufferEmptySidePile } from '@application/battle/SufferEmptySidePile';
import { PutOnExtraPile } from '@application/battle/PutOnExtraPile';
import { MoveExtraPileCard } from '@application/battle/MoveExtraPileCard';
import { RemoveExtraPileCard } from '@application/battle/RemoveExtraPileCard';
import { SufferEmptyMarketPile } from '@application/battle/SufferEmptyMarketPile';
import { UndoAction } from '@application/battle/UndoAction';
import type { CatalogReader } from '@application/catalog/CatalogReader';
import { GetCatalog } from '@application/catalog/GetCatalog';
import type { LocalizedCatalogReader } from '@application/catalog/LocalizedCatalogReader';
import type { CollectionRepository } from '@application/collection/CollectionRepository';
import { GetCollection } from '@application/collection/GetCollection';
import { SaveCollection } from '@application/collection/SaveCollection';
import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import { GetBannedCards } from '@application/market/GetBannedCards';
import { UnbanCard } from '@application/market/UnbanCard';
import { BanMarketCard } from '@application/setup/BanMarketCard';
import { DrawGameSetup } from '@application/setup/DrawGameSetup';
import { DrawPoolReader } from '@application/setup/DrawPoolReader';
import { GetSetupChoices } from '@application/setup/GetSetupChoices';
import { RedrawMage } from '@application/setup/RedrawMage';
import { RedrawMarketPile } from '@application/setup/RedrawMarketPile';
import { RedrawNemesis } from '@application/setup/RedrawNemesis';
import { SaveSetupChoices } from '@application/setup/SaveSetupChoices';
import type { SetupChoicesRepository } from '@application/setup/SetupChoicesRepository';
import { ChoosePlayer } from '@application/turn-order/ChoosePlayer';
import { DiscardTurnCard } from '@application/turn-order/DiscardTurnCard';
import { DrawTurn } from '@application/turn-order/DrawTurn';
import { MoveTurnCard } from '@application/turn-order/MoveTurnCard';
import { ReturnTurnCard } from '@application/turn-order/ReturnTurnCard';
import { ShowTurnCards } from '@application/turn-order/ShowTurnCards';

/** The ports the use cases need. Whoever calls this chooses the adapters. */
export interface Ports {
  readonly catalog: CatalogReader & LocalizedCatalogReader;
  readonly collections: CollectionRepository;
  readonly bannedCards: BannedCardsRepository;
  readonly setupChoices: SetupChoicesRepository;
  readonly random: RandomSource;
}

/** Builds every use case from the given ports. Used by createDependencies and by UI tests, with fakes. */
export function createUseCases(ports: Ports): AppDependencies {
  const { catalog, collections, bannedCards, setupChoices, random } = ports;
  const pool = new DrawPoolReader(catalog, collections, bannedCards);
  return {
    getCatalog: new GetCatalog(catalog),
    getCollection: new GetCollection(collections),
    saveCollection: new SaveCollection(collections),
    getBannedCards: new GetBannedCards(catalog, bannedCards),
    unbanCard: new UnbanCard(bannedCards),
    getSetupChoices: new GetSetupChoices(setupChoices, pool),
    saveSetupChoices: new SaveSetupChoices(setupChoices),
    drawGameSetup: new DrawGameSetup(pool, setupChoices, random),
    redrawNemesis: new RedrawNemesis(pool, random),
    redrawMage: new RedrawMage(pool, random),
    redrawMarketPile: new RedrawMarketPile(pool, random),
    banMarketCard: new BanMarketCard(pool, bannedCards, random),
    startGame: new StartGame(catalog, new BuildNemesisDecks(catalog, collections, random), random),
    drawTurn: new DrawTurn(random),
    choosePlayer: new ChoosePlayer(),
    showTurnCards: new ShowTurnCards(),
    moveTurnCard: new MoveTurnCard(),
    discardTurnCard: new DiscardTurnCard(),
    returnTurnCard: new ReturnTurnCard(random),
    changeLife: new ChangeLife(),
    changeMarketPile: new ChangeMarketPile(),
    changeNemesisTokens: new ChangeNemesisTokens(),
    resolveSideBoard: new ResolveSideBoard(),
    loseSideCardTokens: new LoseSideCardTokens(),
    changeCharges: new ChangeCharges(),
    activatePower: new ActivatePower(),
    changeBreach: new ChangeBreach(),
    moveMageCard: new MoveMageCard(),
    prepSpell: new PrepSpell(),
    castSpell: new CastSpell(),
    destroyMageCard: new DestroyMageCard(),
    gainCard: new GainCard(),
    moveGainedCard: new MoveGainedCard(),
    gainSideCard: new GainSideCard(random),
    sufferEmptySidePile: new SufferEmptySidePile(),
    putOnExtraPile: new PutOnExtraPile(),
    moveExtraPileCard: new MoveExtraPileCard(),
    removeExtraPileCard: new RemoveExtraPileCard(),
    sufferEmptyMarketPile: new SufferEmptyMarketPile(),
    lookAtDecks: new LookAtDecks(),
    drawMageCard: new DrawMageCard(),
    refillHand: new RefillHand(),
    shuffleMageDeck: new ShuffleMageDeck(random),
    resolveNemesisCard: new ResolveNemesisCard(random),
    changeNemesisCard: new ChangeNemesisCard(random),
    discardNemesisCard: new DiscardNemesisCard(random),
    discardTopNemesisCard: new DiscardTopNemesisCard(),
    returnNemesisCard: new ReturnNemesisCard(random),
    showNemesisCard: new ShowNemesisCard(),
    moveNemesisCard: new MoveNemesisCard(),
    putNemesisCardOnDeck: new PutNemesisCardOnDeck(),
    undoAction: new UndoAction(),
  };
}
