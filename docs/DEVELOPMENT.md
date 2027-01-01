# Development

How to run, check and release Aeon's End Companion. The structure of the code is described in [ARCHITECTURE.md](ARCHITECTURE.md).

## Stack

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · Zustand · Zod (build only) · vite-plugin-pwa · Vitest + Testing Library · ESLint + Prettier

The code follows clean architecture and SOLID principles.

## Getting started

Requires Node.js 26 (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script                   | What it does                                |
| ------------------------ | ------------------------------------------- |
| `npm run dev`            | Dev server with hot reload                  |
| `npm run check`          | Format check, lint, type-check and tests    |
| `npm run test:watch`     | Tests in watch mode                         |
| `npm run build`          | Production build into `dist/`               |
| `npm run preview`        | Serve the production build locally          |
| `npm run format`         | Format all files                            |
| `npm run lighthouse`     | Lighthouse scores, on phone and computer    |
| `npm run build-app-icon` | Rebuild the app icons from the wiki artwork |

To try the app on your phone during development, run `npm run dev -- --host` and open the printed network address on a phone connected to the same Wi-Fi.

The app icon is built by `scripts/build-app-icon.js`; the aether symbol of the card texts is `AetherIcon` in `src/presentation/components/icons.tsx`.

## Releases

```bash
npm version minor          # or patch / major: bumps package.json and creates the vX.Y.Z tag
git push --follow-tags
```

The tag triggers [.github/workflows/release.yml](../.github/workflows/release.yml), which:

1. Runs the full CI.
2. Pushes the multi-arch image to GitHub Container Registry.
3. Publishes the app on [GitHub Pages](https://bruneltristan.github.io/Aeon-s-End-Companion/).
4. Creates a GitHub release with the zipped static build and the image digest to pin in `.env`.

GitHub Pages needs two settings in the repository, made once: **Settings → Pages → Source** set to **GitHub Actions**, and a tag rule `v*.*.*` in **Settings → Environments → github-pages → Deployment branches and tags**.

## Contributing

`main` is protected: for now only the repository owner can push to it (see [.github/rulesets/](../.github/rulesets/)). Suggestions and bug reports are welcome as issues.
