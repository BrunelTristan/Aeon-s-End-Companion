# TODO

Backlog for Aeon's End Companion. Tick items as they are done.

---

## 0. Foundation

- [x] Repository, React 19 + Vite 8 + TypeScript 6 + Tailwind 4 + Zustand + Zod
- [x] Clean architecture folders, with layer rules enforced by ESLint
- [x] Offline, installable PWA
- [x] App icon from the game's opened-breach and aether artwork (`npm run build-app-icon`)
- [x] EN/FR dictionaries (English is the reference), language switch, dark theme
- [x] CI: format, lint, type-check, tests, build, production dependency audit, multi-arch image build
- [x] Release on a `v*.*.*` tag:
  - Docker image for `linux/amd64`, `linux/arm64` and `linux/arm/v7`, pushed to GHCR
  - GitHub release with the static web build as a zip
- [x] `compose.yaml`: each installation chooses its host port with `PORT`; the image always listens on 8080
- [x] Image pinned by digest (`IMAGE_DIGEST`), printed in each GitHub release's notes
- [x] Sign the image with GitHub artifact attestations and document `gh attestation verify` for installers
- [x] MIT licence
- [x] Push to GitHub
  - [x] Import the branch rulesets in `.github/rulesets/`: only the owner can push to `main`, and nobody can force-push or delete it
  - [x] Make the GHCR package public if wanted
- [x] App navigation: routing, with a menu at the top right (home, settings, help, about); no tab bar, to leave the room to the game
- [x] Main page: continue the game in progress, start a new one (with a warning), settings, help and about
- [ ] Playwright end-to-end tests at phone sizes (360×640, 390×844), run in CI

---

## MVP: v1.0 "Prepare a game"

Goal: on a phone, even offline, prepare a game: choose the collection, then draw the market, the nemesis and the mages. Playing at the table is **not** in the MVP.

Everything is built and must work in **English** first. The **French translation** (interface and card texts) ships with the MVP.

### M1. Card catalogue (`catalog`)

- [x] Domain model:
  - Expansion: id, wave, standalone or expansion, name per language
  - Supply card: gem / relic / spell, cost, text per language
  - Mage
  - Nemesis: difficulty, HP, box
- [x] Catalogue built in our own JSON format; the JSON is now the only source of truth
- [x] `JsonCatalogRepository` adapter, validated with Zod, plus a test that the bundled data parses
- [x] All 27 boxes, waves 1–9 (_Extension count_)
- [x] Card text in English, translated to French; falls back to English when no French text exists (_Card translation_)

### M2. Collection (`collection`)

- [x] Choose owned boxes as any subset, with no forced core box (_Accept extension without set_)
  - Show a warning, not a block, when no standalone box is selected
- [x] Select all, none, or a whole wave; the choice is saved on the device

### M3. Market (`market`)

- [x] Market randomizer: 3 gems, 2 relics, 4 spells from the collection, no duplicates (_Market Randomizer_)
- [x] Presets: official Market Setup 1–6 (type and cost rule per slot) plus fully random (_Market Pre setup_)
- [x] Re-draw one slot; ban a card
- [x] Constraint solver with a clear message when the collection cannot satisfy a preset

### M4. Nemesis and mages (`setup`)

- [x] Nemesis randomizer with a difficulty filter (_Némésis Randomizer_), plus manual choice; defaults to "Random" or the last choice
- [x] Mage randomizer without duplicates, plus manual choice; each seat defaults to "Random" or the last choice
- [x] 1–4 players, including solo (_Allow One player_)
- [x] Setup summary screen: market, nemesis and mages, ready to lay out on the table

### M8. Quality gates for v1.0

- [x] Every screen and every card with a French text is available in French (the type-checker enforces the interface keys)
- [x] One-hand layout, touch targets of at least 44 px, checked at 360 px wide
- [x] Domain test coverage of at least 90 %
- [x] Lighthouse mobile scores of at least 90 for performance, accessibility and best practices
- [ ] Accessibility: labelled controls, AA contrast, usable with a screen reader

---

## After the MVP: play at the table (v2)

### M5. Turn order (`turn-order`)

- [x] Turn order deck by player count, following the official rules, including solo with 3 turn cards (_Order Randomizer_)
- [ ] Allow solo to have 3 or 4 turn order (for adjusting difficulty)
- [x] Difficulty mode of the rulebook, chosen with the nemesis: Normal or Expert (increased difficulty of the nemesis)
- [x] Expert mode of Rageborne: it loses 1 Fury after a Strike instead of 3
- [x] Expert mode of Crooked Mask: a destroyed corruption goes to the discard pile of any player
- [x] Expert mode of Prince of Gluttons: devour nine more cards before the first turn
- [ ] Extinction mode: Expert, with 8 life per mage, 25 for Gravehold and 10 more for the nemesis
- [x] Draw, reshuffle at the end of the round, history of the round
- [x] Card-effect actions, behind a tap on the turn order: show the cards of the draw pile, move them or discard the next one; put a discarded card back on top, at the bottom or shuffled in

### M6. Battle tracking (`battle`)

- [x] Main view of the table: Gravehold, market, nemesis, mages and turn order on one screen, with a menu that leads home without losing the game
- [x] Health of Gravehold (30), the nemesis (from its data) and each mage (10) on every device; on a phone, a tap opens a mage who is not playing in place of whoever plays (_Némésis management_, basic version)
- [x] Market: cards left in each pile (7 gems, 5 relics or 5 spells when full), with - / + and the text of each card; a window on a phone, directly on the table on a wide screen
- [ ] One view per zone (mage, nemesis, market), opened from the main view
- [x] Starting breaches of each mage in the catalogue, missing breaches and breach I closed included
- [ ] Manual minion list: add a minion with name and HP, damage it, remove it (_Minions Management_, basic version)
- [ ] Large +/- buttons, long press for ±5, or double tap
- [ ] End-of-game screen: victory or defeat
- [x] "Start the game" button on the setup summary screen

### M7. Persistence and play UX

- [x] Save the game in progress automatically and resume it after closing the app (kept by `gameStore` in the local storage)
  - [ ] Keep the game through an update of the app that changes its shape: it is forgotten for now
- [ ] Keep the screen awake during a game (`WakeLock` port)
- [x] Undo the last action: any of the last 10, with the button beside the menu (`BattleHistory.ts`)
- [ ] On tablet/computer allow player orientations
- [ ] "New version available" prompt for PWA updates

---

## Additional features

### At the table

- [ ] Nemesis deck automation: tiered deck by player count, guided nemesis turn with attacks, powers and minions (_Némésis management_, full version; idea from L)
  - [x] Card data: basic, upgraded basic and own cards of every nemesis of the catalogue, plus their side cards (strikes, acolytes, pods, …), in English
  - [ ] French texts: progress of each box in [docs/EXPANSION_SUPPORT.md](docs/EXPANSION_SUPPORT.md)
  - [x] Mother of Rust, The Coven and Experiment 153, with their cards: they have no life of their own, so the app shows "Special life"
  - [ ] Number of copies of the side cards (6 Spell Fetters, 4 Orps, …)
  - [x] Build the deck by player count and tier
  - [ ] Paradox of Myth and Bone: play its two decks (already built by the domain), with a life total for each half (40 each, 10 more for 1 or 2 players); until then the players use their own cards
  - [x] Guided nemesis turn: one card at a time, oldest first, then the new card; life, shields and power tokens of the cards in play
  - [x] State of the deck in the main view: one tick per card, by tier
  - [x] Empty nemesis deck: the nemesis unleashes three times instead of drawing
  - [x] Nemesis discard pile, in the real order: bring a card back into play or discard the top card of the deck, also from the card that says it (Awaken, Engulf, Vex, …)
  - [x] Cards that place or look at cards of the nemesis deck: Hasten, Distort, Infinite Enmity and Rift Scourge go to its bottom by themselves; the players look at the next cards, change their order, put the bottom card or a card in play on top (Scrying Bolt, Fate's Edge, All Out Barrage, Dimensional Key)
  - [ ] Cards that also need a side deck: the prophecies of Twice-Dead Prophet, which take the bottom card of the nemesis deck, and Quilius's Challenger deck
  - [x] Discard any power, even during the nemesis turn and without a printed cost (Razra's Rip Guard), or cancel the attack or power just drawn (Adelheim's Aethereal Ward), from the nemesis cards window
  - [x] Play with a real nemesis deck: Settings can turn off the nemesis cards of the app, even during a game
  - [ ] Powers that stay for the rest of the game once resolved (Hex of Vulnerability, Scaled Flesh, …): the app discards them
- [ ] Automated minions and power countdowns linked to the nemesis deck (_Minions Management_, full version)
- [ ] Nemesis-specific mechanics and tokens
  - [x] Board of the nemesis (Unleash, rules, increased difficulty, setup), opened from its name on the play page and on the drawn game; the setup only on the drawn game
  - [x] Token counter of the nemesis: none, generic, or with its own name (Fury, husks, rubble); starting numbers in the catalogue
  - [ ] Final symbols of the nemesis tokens / special icons (`NemesisTokenIcon`) are placeholders
  - [x] Starting tokens checked on the nemesis boards: The Wailing, The Wrath and Twice-Dead Prophet start with some; The Infecter, The Timeless, Bishop of Scrolls and Mist Revealed start with none
  - [x] Token rules: Magus of Cloaks keeps 2 to 8 tokens, Carapace Queen has at most 15 husks
  - [ ] Tokens that are not a simple count: Deathmind's Bridge tokens, The Terror in Brass's Armor Chart
  - [x] Side deck drawn during the nemesis turn (`SideDeck.ts`), used by Rageborne's strike deck: each strike is a step of the nemesis turn, with a button to remove 3 Fury; one more at the end of the turn from 4 Fury
  - [x] Board that holds the tokens of a nemesis (`SideBoard.ts`), used by Carapace Queen's Husk Track: what to resolve when it Swarms, with a button on the current line, opened from the tokens on a phone and from a small picture of the board on wide screens
  - [x] Side cards that the players gain (`SidePile.ts`), used by Crooked Mask's corruptions: given to any mage from the tile beside the nemesis, on top of the deck, shuffled in or in hand
  - [x] Pile that the nemesis adds to the market (`ExtraPile.ts`), used by Prince of Gluttons' devoured pile: a tenth pile with all its cards to read, filled from the market or from the tile beside the nemesis, whose last card the mages can gain
  - [x] Aeon's End box: husks with 2 life each (Foul Multitudes): a badge on their number while the card is in play; the players remember the damage of the turn
  - [ ] The other boxes
- [ ] Nemesis-specific turn order cards (Maelstrom, Blitz, …) and Friends & Foes (idea from O)
- [ ] Mage board
  - [x] Charges: add or remove them, and activate the power once they are full
  - [ ] Final charge symbol: the lightning bolt (`ChargeIcon`) is a placeholder
  - [x] Breaches: focus, open or destroy it, with the usual costs; a breach focused this turn glows
  - [ ] Final symbol to destroy a breach: the trash (`DestroyIcon`) is a placeholder
  - [x] Prep and cast spells, for any mage at any time: tap a spell in hand, then a breach; a breach holding a spell is full gold, with its name
    - [x] Several spells in the same breach (Kadir's Otherworldly Gate, Link)
    - [x] A destroyed breach sends its spells to the discard pile
    - [ ] Rules of prepping: for now every breach takes any spell, even closed or already holding one
    - [x] One spell over two breaches: tap between them; each open breach gives its bonus, and destroying either one discards the spell
  - [x] Special breaches and their costs (Lucien, Thraxir, Yan Magda, …) in the catalogue
  - [x] Damage that an opened breach adds to a spell, on the Cast button: +1 for III and IV, special mages in the catalogue (`castDamages`)
    - [ ] Check Indira, Kiri, Remnant (The Outer Dark) and Gygar (Legacy of Gravehold), whose special breaches could not be read: +1 for III and IV for now
  - [ ] The rest of what an opened breach adds (Raven's Knowledge, a charge, damage that varies, …), and its special name
  - [ ] Breaches gained during the game: Dezmodia's Sigil breaches, Rhys's Artificial breaches, the Phoenix breach
  - [ ] Breaches that cannot be destroyed (Kiri, Stake)
- [ ] Unique cards of the mages
  - [x] Card data: starting cards and side cards (swap zone, facet deck, …) of every mage of the catalogue, in English
  - [ ] Translations: progress of each box in [docs/EXPANSION_SUPPORT.md](docs/EXPANSION_SUPPORT.md)
  - [x] Starting hand and deck of every mage, with Crystal and Spark in every language
  - [ ] Number of copies of the side cards (facets, Rips, …)
  - [x] Hand, deck and discard pile of each mage in the app, which Settings can turn off
  - [x] Destroy a card in hand, in the discard pile or in the deck, once shown
  - [x] Shuffle the discard pile into the deck (Gather Darkness, Chaos Flail, …)
  - [x] Gain a card from the market, for any mage at any time: in the discard pile, on top of the deck or in hand
  - [x] Look at the top cards of the deck of a mage, then discard them or leave them; the top card of every deck at once (Sifter's Pearl, Time Rift)
  - [ ] Change the order of the cards looked at (Thought Totem), or prep one of them (Eternity Charm, Starfall)
  - [ ] Show the side cards in the app
- [x] Undo history across all actions (the last 10)
- [ ] Tutorial for using the app in the game, step by step. toggle option : automaticcaly shown when user play a tutorial market setup

### Setup

- [ ] Custom market templates: type and cost range per slot, saved on the device (_Market Pre setup_, advanced; idea from F)
- [x] F's named market templates: their names on the official setups 1–6 (Équilibré, Porte-monnaie percé, …), which keep their official rules, plus Polyvalent and Premium; the "Sans limite" template is our random market
- [x] Ready-made markets of the standalone boxes: the tutorials (first games), with their nemesis and, for 4 players, their mages, and the other suggested supplies (Deck Destruction, …)
  - [ ] Legacy of Gravehold: its two first markets need cards missing from the catalogue (Fractured Lightning, Rainbow Surge, Irradiated Jewel, Leviathan Shell, Shifter's Cloak, maybe more)
  - [ ] Check the tutorials against the first game sheets of the boxes: they come from the wikis
- [ ] Expedition / campaign mode (idea from F and O)
- [ ] Share a setup by URL or QR code, using a seeded `RandomSource`
- [ ] Collection profiles, one per player's collection
- [ ] Give mages informations on the setup phase
- [ ] Adjust diffculity :
  - nemesis hard rules (Rageborne loses 1 Fury instead of 3 after a strike, …)
  - game adpatation (player -2 life, gravehold -5 life, Nemesis + 10 life)
- [ ] Promos

### Content and visuals

- [ ] Card display styled by type and cost (_Card visuals_)
  - Use real card images (for back and front)
- [ ] Browser for cards, mages and nemeses, with search and filters
- [ ] Favourites and personal notes
- [ ] Help page
  - [x] Buttons and symbols, only those of the device in use (`buttonGroups.tsx`)
  - [x] Short explanations of the turn order, the nemesis turn, the mages and the market
  - [ ] Explain the mechanics of the game in more detail
- [x] About page: version, credits, links to GitHub to contribute or report a problem
- [x] Better display on tablet and computer screens: whole cards, nothing to open

### Languages

- [x] Interface in German, Polish and Japanese (_App translation_)
- [x] German, Polish and Japanese card data from fan projects, for the boxes they cover
- [ ] More interface languages (IT, ES)
- [ ] Mark fan translations clearly for boxes that have no official French edition

### History and data

- [ ] Game history: win/loss per nemesis and mage, difficulty
- [ ] Export and import of all saved data (JSON backup)
- [x] Global Undo
- [ ] Global Undo full Turn

### Look and feel

- [ ] Gem / relic / spell colour coding, animations, haptic feedback, sound cues (_App visuals_)

### Distribution

- [ ] Optional: wrap with Capacitor for the Play Store / App Store

### Multiplayers

- [ ] allow multi player on same server
- [ ] allow multi player on different server

---

## Where each of your 14 features lands

| Feature                      | Milestone                                             |
| ---------------------------- | ----------------------------------------------------- |
| App translation              | English, French, German, Polish, Japanese; more later |
| Card translation             | English, French; German, Polish, Japanese in part     |
| Card visuals                 | After the MVP                                         |
| App visuals                  | Ongoing; polish after the MVP                         |
| Dark theme                   | Done                                                  |
| Market Randomizer            | M3                                                    |
| Market Pre setup             | M3 (official setups); custom templates after the MVP  |
| Order Randomizer             | M5, after the MVP                                     |
| Némésis Randomizer           | M4                                                    |
| Minions Management           | M6, after the MVP (manual); automated later           |
| Némésis management           | M6, after the MVP (health); nemesis deck later        |
| Extension count              | M1 (27 boxes)                                         |
| Accept extension without set | M2                                                    |
| Allow One player             | M4 (setup for 1–4 players); solo turn order in M5     |
