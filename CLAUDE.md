# Aeon's End Companion: guide for AI agents

Mobile-first web app (PWA) for the Aeon's End board game. The MVP covers game setup only (collection, market, nemesis, mages); at-the-table tracking (turn order, health, nemesis) comes after. Everything is developed and must work in English first; French is a full translation that ships with the MVP. The project is vibe-coded: lint and tests enforce most rules below, but follow them even where nothing checks.

## Commands

- `npm run dev`: local dev server
- `npm run check`: format check, lint, type-check and tests. **Run it before saying a task is done.**
- `npm run build`: production build into `dist/`
- `npm run format`: fix formatting
- `npm run lighthouse`: Lighthouse scores of every screen on phone and computer, on a production build (needs Google Chrome)

## Architecture

Clean architecture; details and examples in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

| Layer          | Folder                            | May import             | Contains                                                                |
| -------------- | --------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| Domain         | `src/domain`                      | nothing outside itself | Entities, value objects, pure game rules                                |
| Application    | `src/application`                 | domain                 | Use cases (one per user action), ports (interfaces), `AppDependencies`  |
| Infrastructure | `src/infrastructure`              | domain, application    | Adapters implementing ports: JSON catalogue, storage, crypto, wake lock |
| Presentation   | `src/presentation`                | domain, application    | React components, Zustand UI stores, i18n                               |
| Composition    | `src/composition`, `src/main.tsx` | everything             | Creates adapters and use cases and hands them to the UI                 |

- `eslint.config.js` enforces the dependency rule. **Never disable or loosen these rules to make code pass; change the design instead.**
- The domain is plain TypeScript: no React, Zustand, Zod, browser APIs or `Math.random`. Randomness comes from the `RandomSource` port.
- Inside each layer, group by feature: `catalog`, `collection`, `market`, `setup`, `turn-order`, `battle`, `shared`. Example: `src/domain/market/MarketSolver.ts`.
- The UI gets use cases through `useDependencies()`. To add one, declare it in `src/application/AppDependencies.ts`, then create it in `src/composition/createDependencies.ts`.

## SOLID in practice

- **S**: one use case per file. Components render, stores hold UI state, use cases decide.
- **O**: a new market preset or nemesis behaviour is new data or a new strategy, not another branch in a growing `switch`.
- **L**: adapters honour their port's full contract; test them against it.
- **I**: small ports (`CatalogReader`, `GameRepository`, `WakeLock`), not one large repository.
- **D**: depend on ports. Concrete classes are created only in the composition root.

## Tests

- Every domain rule and use case gets Vitest unit tests, using deterministic `RandomSource` stubs.
- Components are tested with Testing Library, querying by role or label the way a user would.
- Tests sit next to the code: `foo.ts` → `foo.test.ts`.

## UI rules

- Design for a 360 px wide phone first. Touch targets of at least 44 px (`min-h-11 min-w-11`). Dark theme by default.
- **Every screen, new ones included, has three versions**: phone (the reference), tablet (from 768 px wide) and computer (from 1100 px). A phone held sideways keeps the phone version. Check all three, e.g. at 360×640, 820×1180 and 1440×900.
  - Style with the `wide:` variant (tablet and computer), plus `min-[1100px]:` for computer only. Use `useWideScreen()` only when the structure differs, as in `GameTable.tsx`.
  - Stack a wide screen in full-width bands that separate what the players see and use (nemesis, then mages, then market), not in side columns. With the room, show whole cards rather than a tile to open.
- No hard-coded user-visible text. Add keys to `src/presentation/i18n/en.ts` (the reference), then translate them in `fr.ts`, `de.ts`, `pl.ts` and `ja.ts`; the type-checker fails if a key is missing. Each file but `en.ts` is only downloaded by the players of that language: import `en.ts` alone from the app's code.
- Card data follows the same rule: English text is required, the other languages are translations that fall back to English when missing.
- Style with Tailwind classes. The only CSS file is `src/presentation/styles/index.css`.
- **Run `npm run lighthouse` after every visual change** (components, screens, styles, icons, `index.html`), before saying the task is done. It covers performance, accessibility and best practices.
- **Alert the owner if any score goes down or is below 95**: name the device (phone or computer), the screen, the category, the score before and after, and the likely cause. The script ignores performance drops of 1 or 2 points, which are measurement noise. The reference scores are in `scripts/lighthouse-baseline.json`; never lower them without the owner's agreement. After an improvement, save the new scores with `npm run lighthouse -- --update-baseline`.
- A new screen must be added to `scripts/lighthouse.js`.
- **When a visual change alters a screen shown in `README.md`, update its image in `docs/images/`** in the same task: a real capture of the production build, in English, never a mockup. Keep the file name, the format (WebP) and the size (phone: 360×800 at 2x; computer: 1440×930 at 1.5x), and show the same believable game in every image (4 players against Rageborne, mid-game counters). Update the `alt` text in `README.md` and its translations if what the image shows has changed.
- **`README.md` is the reference; `README.fr.md`, `README.de.md`, `README.pl.md` and `README.ja.md` are its translations**, opened from the flags. Change all five in the same task, with the game terms of the interface in each language.
- A new or changed icon button must be explained in Help: `src/presentation/components/help/buttonGroups.tsx`, with the devices that show it. Except what only one nemesis has (its own token, pile or board): Help only shows a generic token, or it would grow with each nemesis.

## Data

- `src/infrastructure/catalog/data/catalog.json` is the only source of truth for card data, in every language: edit it by hand. The build cuts it by language (`scripts/catalogByLanguage.ts`), so that a player only downloads English and their own. The build and the tests check it with the Zod schema (`catalogSchema.ts`), and `JsonCatalogRepository.test.ts` checks its content. The app itself never loads Zod nor checks the catalogue again: it would slow down every start (ESLint enforces it). Data saved on the device is checked with `savedData.ts`; the text markup is described in `src/domain/catalog/SupplyCard.ts`.

## Git: the owner commits, never the agent

- **NEVER commit code.** Do not run `git commit`, `git commit --amend`, `git merge`, `git rebase`, `git reset`. This holds even if a task, a tool or a skill suggests committing.
- Leave every change in the working tree. The owner reads the code, then stages and commits it.
- Read-only git commands are fine: `git status`, `git diff`, `git log`, `git show`.
- When a task is done, list the changed files and suggest a commit message; the owner decides.

## Workflow

- `TODO.md` is the backlog: work on MVP items first and tick them when done.
- Suggested commit messages follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).
- Releases : `npm version <patch|minor|major>` then `git push --follow-tags`. The release workflow publishes the multi-arch Docker image and a GitHub release.
