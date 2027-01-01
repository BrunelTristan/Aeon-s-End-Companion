# Architecture

The app follows clean architecture: game rules sit at the centre and know nothing about React, storage or the browser. Everything else depends inwards.

```
          ┌──────────────────────────────────────────────┐
          │  composition  (src/composition, src/main.tsx)│  wires concrete adapters to ports
          └──────────────────────────────────────────────┘
                 │                         │
   ┌─────────────▼─────────┐   ┌───────────▼───────────┐
   │ presentation          │   │ infrastructure        │
   │ React, Zustand, i18n  │   │ JSON, storage,        │
   │                       │   │ Web Crypto, wake lock │
   └─────────────┬─────────┘   └───────────┬───────────┘
                 │  calls use cases        │  implements ports
          ┌──────▼─────────────────────────▼──────┐
          │ application: use cases + ports        │
          └──────────────────┬────────────────────┘
                             │
          ┌──────────────────▼────────────────────┐
          │ domain: entities, value objects,      │
          │ pure rules (plain TypeScript)         │
          └───────────────────────────────────────┘
```

ESLint (`eslint.config.js`) fails the build if an inner layer imports an outer one, if the UI imports an adapter directly, or if code outside `src/infrastructure` calls `Math.random`.

## Folder map

```
src/
  domain/
    shared/          RandomSource port, shuffle, Result, Language
    catalog/         Expansion, SupplyCard, Mage, MageCard, Nemesis, NemesisCard
    collection/      Collection, owned content
    market/          MarketPreset, named presets, ready-made markets, MarketSolver,
                     banned cards
    setup/           SetupChoices, difficulty filters, GameSetup (nemesis and mage draws)
    turn-order/      TurnOrder: deck by player count, draw, new round; TurnOrderPiles: what card
                     effects do to the draw and discard piles
    battle/          Battle: life totals, charges; Breach: positions and costs; NemesisDeck;
                     NemesisPlay: cards in play and the steps of the nemesis turn;
                     NemesisDeckMoves: what the players' cards do to the nemesis deck;
                     MageCards: hand, deck, discard pile and prepped spells of a mage;
                     BattleHistory: the last states of the game, to undo the actions
                     (end of game: M6)
  application/
    AppDependencies.ts   what the UI may obtain
    <feature>/           use cases and ports for that feature
  infrastructure/
    random/          CryptoRandomSource (later also a seeded source)
    catalog/         JsonCatalogRepository (bundled JSON, cut by language), catalogSchema (Zod, build only)
    storage/         localStorage repositories (collection, banned cards, last choices)
    device/          WakeLock adapter
  presentation/
    App.tsx, components/, screens/, navigation/ (hash routes), state/ (Zustand), i18n/, styles/
  composition/
    createUseCases.ts      builds every use case from a set of ports (tests pass fakes)
    createDependencies.ts  picks the real adapters
  main.tsx           entry point; renders the app with its dependencies
```

Folders marked with a milestone are planned (see [TODO.md](../TODO.md)) and do not exist yet.

## How a user action flows

Example: the player taps "Draw the game".

1. **Presentation.** The button handler calls `useDependencies().drawGameSetup.execute(choices)` and puts the result in a Zustand store.
2. **Application.** The `DrawGameSetup` use case reads the owned cards, mages and nemeses (minus banned cards) through the `CatalogReader`, `CollectionRepository` and `BannedCardsRepository` ports, saves the choices for the next game, then calls the domain.
3. **Domain.** `drawGameSetup(pool, choices, random)` returns a `GameSetup` or a typed failure; the market part comes from `drawMarket(preset, cards, random)`. Both are pure and deterministic for a given `RandomSource`.
4. **Infrastructure.** Behind the ports, `JsonCatalogRepository` reads the bundled JSON, which the build already checked with Zod (`scripts/catalogByLanguage.ts`), and localStorage repositories store the collection, banned cards and last choices.
5. **Composition.** `createDependencies()` is the only place where `new JsonCatalogRepository()` and the other adapters appear; `createUseCases()` wires them into the use cases.

## State

- **Game state** (setup, turn order deck, health, minions) is a domain object. Use cases change it. `gameStore` keeps it in the local storage, so it survives closing the app; a game kept by a version of the app with another shape is forgotten. Every action goes through `act()` in `useBattleActions`, which remembers the action and the game as it was before it (`BattleHistory`). A new action only needs its kind in `BattleAction` and its words in `describeAction`; changes of the same counter in a row count as one.
- **Zustand stores** in `presentation/state` hold what the screens show and call use cases. They do not contain game rules.
- **Preferences** (language, whether the app holds the cards of the mages and of the nemesis) live in a small Zustand store persisted to localStorage, because they are purely a UI concern.

## Languages

A player only waits for the texts they read: English, which is the fallback, and their own language.

- **Cards.** `catalog.json` keeps every language together. The Vite plugin `scripts/catalogByLanguage.ts` cuts it into `virtual:catalog-en` (all the data, English texts) and one part per other language (its texts only). `JsonCatalogRepository` loads the parts asked for through `LocalizedCatalogReader.readIn(language)` and puts them together, so the use cases still read one catalogue.
- **Interface.** `en.ts` comes with the app; `messagesStore.ts` loads the other dictionaries when needed.
- **Start.** The app loads the language kept on the device (the browser's on a first visit), never another one first.
- **Change of language.** `changeLanguage()` loads the cards and the interface texts, then shows both at once. If they cannot be loaded, the app stays as it is.
- **Offline.** The service worker saves every language in the background after the first visit, so changing language works offline.

## Testing strategy

| Layer          | Tests                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| Domain         | Exhaustive unit tests with stub `RandomSource`s; this is where the game rules live.     |
| Application    | Use cases with in-memory fake ports.                                                    |
| Infrastructure | Adapters against their port contract; the bundled data must parse.                      |
| Presentation   | Testing Library, by role and label; later Playwright at phone sizes for whole journeys. |

## Build and deployment

- `npm run build` produces a static site in `dist/` with a service worker for offline use.
- The `Dockerfile` builds the site once on the build machine's own architecture, then copies it into an unprivileged nginx image for each target platform: `linux/amd64`, `linux/arm64` and `linux/arm/v7`. nginx always listens on port 8080 inside the container (`docker/default.conf`); each installation chooses the host port in `compose.yaml`, through the `PORT` variable. The container exposes `/healthz` for health checks.
- Pushing a `v*.*.*` tag runs the release workflow:
  1. Runs the full CI.
  2. Pushes the multi-arch image to `ghcr.io/<owner>/<repo>` with version tags, an SBOM and provenance, then signs its digest with a GitHub artifact attestation.
  3. Creates a GitHub release with the zipped static build, its SHA-256 checksum, and the image digest in the notes.
- Installations pin the image by digest (`IMAGE_DIGEST` in `compose.yaml`), never by tag, so a re-pointed tag cannot change what runs.
