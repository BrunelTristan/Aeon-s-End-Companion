import type { Battle } from '@domain/battle/Battle';
import { countOf, type BattleCounter } from '@domain/battle/BattleAction';
import type { PastAction } from '@domain/battle/BattleHistory';
import { movedCard } from '@domain/battle/MageCards';
import { currentCard } from '@domain/battle/NemesisPlay';
import { currentLine } from '@domain/battle/SideBoard';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { GameSetup } from '@domain/setup/GameSetup';
import type { LocalizedText } from '@domain/shared/Language';
import { currentTurn, type TurnOrderCard } from '@domain/turn-order/TurnOrder';
import type { Messages } from '@presentation/i18n/en';
import { format } from '@presentation/i18n/format';
import { breachNumeral } from './breachNumeral';
import { describeTurnCard } from './describeTurnCard';

interface Names {
  setup: GameSetup;
  t: Messages;
  localize: (text: LocalizedText) => string;
  findCard: (cardId: string) => NemesisCard | undefined;
  findPlayerCard: (cardId: string) => PlayerCard | undefined;
}

/**
 * Says what the last action of the game was, such as "Brama gains 4 life". A card that was moved
 * face down is not named: the players may not know it.
 *
 * @param battle the game now, just after that action
 */
export function describeAction(
  { action, before }: PastAction,
  battle: Battle,
  { setup, t, localize, findCard, findPlayerCard }: Names,
): string {
  const words = t.lastAction;
  const named = (content: { readonly name: LocalizedText } | undefined): string =>
    content ? localize(content.name) : '';
  const mage = (seat: number) => named(setup.mages[seat]);
  const turnCard = (template: string, card: TurnOrderCard | null | undefined) =>
    format(template, { card: card ? describeTurnCard(card, t).name : '' });
  const nemesisCard = (template: string, card: { readonly cardId: string } | undefined) => {
    const found = findCard(card?.cardId ?? '');
    // Only the attack of an empty deck is not in the catalogue.
    return format(template, { card: found ? localize(found.name) : t.play.emptyDeck });
  };

  const counted = (counter: BattleCounter): string => {
    const change = countOf(battle, counter) - countOf(before, counter);
    const say = (of: keyof Messages['lastAction']['counters'], name: string) => {
      const { one, many } = words.counters[of][change > 0 ? 'gain' : 'lose'];
      const n = Math.abs(change);
      return format(n === 1 ? one : many, { name, n });
    };
    switch (counter.of) {
      case 'life': {
        const { target } = counter;
        if (target.kind === 'gravehold') return say('life', t.play.gravehold);
        return say('life', target.kind === 'mage' ? mage(target.seat) : named(setup.nemesis));
      }
      case 'charges':
        return say('charges', mage(counter.seat));
      case 'pileCards':
        return say('pileCards', named(setup.market[counter.index]?.card));
      case 'extraPile': {
        const { extraPile } = before;
        return extraPile ? say('pileCards', t.extraPile[extraPile.rule.type].name) : '';
      }
      case 'nemesisTokens': {
        const { token } = setup.nemesis;
        return say('nemesisTokens', token?.name ? localize(token.name) : t.play.nemesisTokens);
      }
      case 'card': {
        const card = before.nemesisCards?.inPlay[counter.index];
        return say(counter.counter, named(findCard(card?.cardId ?? '')));
      }
    }
  };

  const { turnOrder, nemesisCards } = before;
  switch (action.kind) {
    case 'count':
      return counted(action.counter);
    case 'loseSideCardTokens':
      return counted({ of: 'nemesisTokens' });
    case 'resolveSideBoard': {
      const { sideBoard: board } = setup.nemesis;
      const effect = board?.lines[currentLine(board.lines, before.nemesisTokens ?? 0)]?.effect;
      return effect && 'graveholdDamage' in effect
        ? format(t.play.graveholdSuffers, { n: effect.graveholdDamage })
        : counted({ of: 'nemesisTokens' });
    }
    case 'activatePower': {
      const power = setup.mages[action.seat]?.abilityName;
      return format(words.activatePower, {
        name: mage(action.seat),
        power: power ? localize(power) : '',
      });
    }
    case 'changeBreach':
      return format(words.breach[action.action], {
        name: mage(action.seat),
        breach: breachNumeral(action.index),
      });
    case 'moveMageCard': {
      const { seat, move, index } = action;
      const cards = before.mages[seat]?.cards;
      const cardId = cards && movedCard(cards, move, index);
      return format(words.moveMageCard[move], {
        name: mage(seat),
        card: named(findPlayerCard(cardId ?? '')),
      });
    }
    case 'prepSpell': {
      const {
        seat,
        index,
        breaches: [first, second],
      } = action;
      const cardId = before.mages[seat]?.cards.hand[index];
      return format(second === undefined ? words.prepSpell : words.prepSpellOverTwo, {
        name: mage(seat),
        card: named(findPlayerCard(cardId ?? '')),
        breach: breachNumeral(first),
        next: second === undefined ? '' : breachNumeral(second),
      });
    }
    case 'castSpell': {
      const { seat, index } = action;
      const cardId = before.mages[seat]?.cards.prepped[index]?.cardId;
      return format(words.castSpell, {
        name: mage(seat),
        card: named(findPlayerCard(cardId ?? '')),
      });
    }
    case 'destroyMageCard': {
      const { seat, from, index, toSeat } = action;
      const cardId = before.mages[seat]?.cards[from][index];
      const values = { name: mage(seat), card: named(findPlayerCard(cardId ?? '')) };
      return toSeat === undefined
        ? format(words.destroyMageCard, values)
        : format(words.destroyToDiscard, { ...values, owner: mage(toSeat) });
    }
    case 'gainCard':
      return format(words.gainCard[action.place], {
        name: mage(action.seat),
        card: named(findPlayerCard(action.cardId)),
      });
    case 'gainSideCard': {
      const { seat, place } = action;
      const [cardId = ''] = before.sidePile?.cards ?? [];
      // The players may only look at the card in their hand.
      if (place === 'hand') {
        return format(words.gainCard.hand, {
          name: mage(seat),
          card: named(findPlayerCard(cardId)),
        });
      }
      const { rule } = before.sidePile ?? {};
      return rule ? format(t.sidePile[rule.type].gained[place], { name: mage(seat) }) : '';
    }
    case 'sufferEmptySidePile':
      return format(t.play.graveholdSuffers, { n: before.sidePile?.rule.emptyDamage ?? 0 });
    case 'putOnExtraPile': {
      const { rule } = before.extraPile ?? {};
      const card = named(findPlayerCard(action.cardId));
      return rule ? format(t.extraPile[rule.type].put, { card }) : '';
    }
    case 'sufferEmptyMarketPile':
      return format(t.play.graveholdSuffers, { n: before.extraPile?.rule.emptyDamage ?? 0 });
    case 'lookAtDecks': {
      const turnedOver = battle.mages.flatMap(({ cards }, seat) => {
        const changed = cards.discarded.length !== before.mages[seat]?.cards.discarded.length;
        return changed ? [mage(seat)] : [];
      });
      return format(words.lookAtDecks, { names: turnedOver.join(', ') });
    }
    case 'drawMageCard':
      return format(words.drawMageCard, { name: mage(action.seat) });
    case 'refillHand':
      return format(words.refillHand, { name: mage(action.seat) });
    case 'shuffleMageDeck':
      return format(words.shuffleMageDeck, { name: mage(action.seat) });
    case 'drawTurn':
      return turnCard(words.drawTurn, currentTurn(battle.turnOrder));
    case 'choosePlayer':
      return format(words.choosePlayer, { name: mage(action.seat) });
    case 'showTurnCards':
      return action.which === 'all'
        ? words.showTurnCards
        : turnCard(words.showTurnCard, turnOrder.deck[action.which]);
    case 'moveTurnCard':
      return words.moveTurnCard;
    case 'discardTurnCard':
      return turnCard(words.discardTurnCard, turnOrder.deck[action.index]);
    case 'returnTurnCard':
      return turnCard(words.returnTurnCard[action.place], turnOrder.drawn[action.index]);
    case 'nextCard': {
      const play = battle.nemesisCards;
      const card = play?.inPlay[currentCard(play) ?? -1];
      return nemesisCard(words.nextCard, battle.sideDeck?.current ?? card);
    }
    case 'discardCard':
      return nemesisCard(words.discardCard, nemesisCards?.inPlay[action.index]);
    case 'discardTopCard':
      return nemesisCard(words.discardCard, nemesisCards?.deck[0]);
    case 'returnCard':
      return nemesisCard(words.returnCard, nemesisCards?.discarded[action.index]);
    case 'showDeckCard':
      return nemesisCard(words.showDeckCard, nemesisCards?.deck[action.index]);
    case 'moveDeckCard':
      return words.moveDeckCard;
    case 'putOnDeck':
      return nemesisCard(words.putOnDeck, nemesisCards?.inPlay[action.index]);
  }
}
