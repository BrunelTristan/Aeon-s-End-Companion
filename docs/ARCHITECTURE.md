# Architecture

The app follows clean architecture: game rules sit at the centre and know nothing about React, storage or the browser. Everything else depends inwards.

```
          ┌──────────────────────────────────────────────┐
          │  composition  (src/composition, src/main.tsx)│  wires concrete adapters to ports
          └──────────────────────────────────────────────┘
                 │                         │
   ┌─────────────▼─────────┐   ┌───────────▼───────────┐
   │ presentation          │   │ infrastructure        │
   │ React, Zustand, i18n  │   │ JSON + Zod, storage,  │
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
    shared/          RandomSource port, shuffle
    catalog/         Expansion, SupplyCard, Mage, Nemesis          (M1)
    collection/      Collection rules                              (M2)
    market/          Market, MarketPreset, MarketSolver            (M3)
    setup/           GameSetup, nemesis and mage draws             (M4)
    turn-order/      TurnOrderDeck                                 (M5)
    battle/          Battle state: health, minions, end of game    (M6)
  application/
    AppDependencies.ts   what the UI may obtain
    <feature>/           use cases and ports for that feature
  infrastructure/
    random/          CryptoRandomSource (later also a seeded source)
    catalog/         JsonCatalogRepository (bundled JSON, validated with Zod)
    storage/         localStorage / IndexedDB repositories
    device/          WakeLock adapter
  presentation/
    App.tsx, components/, screens/, state/ (Zustand), i18n/, styles/
  composition/
    createDependencies.ts
  main.tsx           entry point; renders the app with its dependencies
```

Folders marked with a milestone are planned (see [TODO.md](../TODO.md)) and do not exist yet.

## How a user action flows

Example: the player taps "Draw a market".

1. **Presentation.** The button handler calls `useDependencies().generateMarket.execute({ presetId })` and puts the result in a Zustand store.
2. **Application.** The `GenerateMarket` use case reads the owned cards through the `CatalogReader` port and the collection through the `CollectionRepository` port, then calls the domain.
3. **Domain.** `MarketSolver.solve(preset, cards, random)` returns a `Market` or a typed failure. It is pure and deterministic for a given `RandomSource`.
4. **Infrastructure.** Behind the ports, `JsonCatalogRepository` parses the bundled JSON with Zod and a localStorage repository stores the collection.
5. **Composition.** `createDependencies()` is the only place where `new JsonCatalogRepository()` and `new GenerateMarket(...)` appear.

## State

- **Game state** (setup, turn order deck, health, minions) is a domain object. Use cases change it, and a `GameRepository` port saves it, so a game survives closing the app.
- **Zustand stores** in `presentation/state` hold what the screens show and call use cases. They do not contain game rules.
- **Preferences** (language) live in a small Zustand store persisted to localStorage, because they are purely a UI concern.

## Testing strategy

| Layer          | Tests                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| Domain         | Exhaustive unit tests with stub `RandomSource`s; this is where the game rules live.     |
| Application    | Use cases with in-memory fake ports.                                                    |
| Infrastructure | Adapters against their port contract; the bundled data must parse.                      |
| Presentation   | Testing Library, by role and label; later Playwright at phone sizes for whole journeys. |

## Build and deployment

- `npm run build` produces a static site in `dist/` with a service worker for offline use.
- The `Dockerfile` builds the site once on the build machine's own architecture, then copies it into an unprivileged nginx image for each target platform: `linux/amd64`, `linux/arm64` and `linux/arm/v7`. The image does not impose a port: nginx renders `docker/default.conf.template` at startup and listens on the `PORT` environment variable, which each installation sets in `compose.yaml` (the image falls back to 8080 only when `PORT` is unset). The container exposes `/healthz` for health checks.
- Pushing a `v*.*.*` tag runs the release workflow:
  1. Runs the full CI.
  2. Pushes the multi-arch image to `ghcr.io/<owner>/<repo>` with version tags, an SBOM and provenance.
  3. Creates a GitHub release with the zipped static build, its SHA-256 checksum, and the image digest in the notes.
- Installations pin the image by digest (`IMAGE_DIGEST` in `compose.yaml`), never by tag, so a re-pointed tag cannot change what runs.
