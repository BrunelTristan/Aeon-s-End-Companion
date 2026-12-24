/**
 * English is the reference language: every other dictionary must provide the same keys.
 * `{name}` placeholders are filled with `format()` from ./format.
 */
export const en = {
  app: {
    title: "Aeon's End Companion",
    version: 'Version',
    loading: 'Loading the cards…',
    loadError: 'The card data could not be loaded. Reload the page to try again.',
  },
  nav: {
    label: 'Main',
    prepare: 'Prepare',
    settings: 'Settings',
  },
  language: {
    label: 'Language',
    en: 'English',
    fr: 'Français',
  },
  common: {
    close: 'Close',
    random: 'Random',
    search: 'Search',
    noMatch: 'Nothing matches this search.',
  },
  cardType: {
    gem: 'Gem',
    relic: 'Relic',
    spell: 'Spell',
  },
  cardTypeNoun: {
    gem: 'gem',
    relic: 'relic',
    spell: 'spell',
  },
  cardTypeNounPlural: {
    gem: 'gems',
    relic: 'relics',
    spell: 'spells',
  },
  cost: {
    any: 'Any cost',
    below: 'Cost < {value}',
    above: 'Cost > {value}',
    exactly: 'Cost {value}',
    oneOf: 'Cost {values}',
    or: ' or ',
    aether: 'Costs {cost} aether',
  },
  card: {
    or: 'OR',
    aether: 'aether',
  },
  collection: {
    firstLaunchTitle: 'Which boxes do you own?',
    firstLaunchHint:
      'Tap a wave to take all its boxes, or tap boxes one by one. You can change this later in Settings.',
    title: 'Collection',
    selectAll: 'Select all',
    clear: 'Clear',
    wave: 'Wave {wave}',
    waveToggle: 'Wave {wave}: all boxes',
    waveCount: '{owned} / {total}',
    standalone: 'standalone',
    standaloneLabel: '{name}, standalone',
    noStandalone:
      'No standalone box selected. You will need the basic cards (crystals, sparks, nemesis cards) of a standalone box to play.',
    empty: 'Select at least one box.',
    continueOne: 'Continue with 1 box',
    continueMany: 'Continue with {count} boxes',
  },
  prepare: {
    title: 'New game',
    players: 'Players',
    nemesis: 'Nemesis',
    mages: 'Mages',
    market: 'Market',
    randomNemesis: 'Random nemesis',
    randomMage: 'Random mage',
    player: 'Player {n}',
    marketPreset: 'Market: {name}',
    draw: 'Draw the game',
    chooseNemesis: 'Nemesis',
    chooseMage: 'Mage of player {n}',
    choosePreset: 'Market',
    searchNemesis: 'Search a nemesis',
    searchMage: 'Search a mage',
    randomWithin: 'Drawn at random among the nemeses of this difficulty.',
    takenBy: 'Player {n}',
  },
  difficulty: {
    label: 'Difficulty',
    any: 'Any',
    easy: '1–4',
    medium: '5–6',
    hard: '7+',
    value: 'Difficulty {value}',
    filter: 'Difficulty: {range}',
  },
  presets: {
    random: 'Random',
    setup: 'Market Setup {n}',
    summary: 'Gems: {gems} · Relics: {relics} · Spells: {spells}',
  },
  game: {
    title: 'Your game',
    backToChoices: 'Back to choices',
    drawAgain: 'Draw again',
    redrawNemesis: 'Draw another nemesis',
    redrawMage: 'Draw another mage for player {n}',
    chosen: 'Chosen',
    health: '{health} HP',
    healthLabel: 'Health',
    charges: '{charges} charges',
    slotRule: 'This pile: {type}, {rule}.',
    redrawCard: 'Draw another',
    redrawNamed: 'Draw another card instead of {name}',
    banCard: 'Ban this card',
    banNamed: 'Ban {name}',
    banHint: 'A banned card is never drawn again. You can allow it again in Settings.',
  },
  failure: {
    emptyCollection: 'Your collection is empty. Choose your boxes in Settings.',
    noCardForSlot:
      'No {type} in your collection fits “{rule}”. Choose another market or add boxes.',
    notEnoughCards:
      'Your collection does not have enough different {types} for this market. Choose another market or add boxes.',
    noOtherCard: 'No other card of your collection fits this pile.',
    noNemesis: 'No nemesis in your collection has this difficulty.',
    noOtherNemesis: 'No other nemesis of your collection has this difficulty.',
    notEnoughMages: 'Your collection has {available} mages: not enough for {needed} players.',
    noOtherMage: 'Every mage of your collection is already at the table.',
  },
  settings: {
    title: 'Settings',
    bannedCards: 'Banned cards',
    noBannedCards: 'No banned cards. You can ban a card from the market of a drawn game.',
    unban: 'Allow',
    unbanLabel: 'Allow {name} again',
    about: 'About',
    credits:
      "Aeon's End is published by Indie Boards & Cards; card names and texts belong to their publishers. French texts for boxes without a French edition are fan translations.",
  },
} as const;

type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

export type Messages = Widen<typeof en>;
