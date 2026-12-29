# Aeon's End Companion

A companion app for the cooperative deck-building board game **Aeon's End**, designed for every screen size: phone, tablet and computer. The first version prepares your games: choose your collection, then draw the market, the nemesis and the mages. It then follows the game at the table: turn order, life totals, and the nemesis turn card by card, with the nemesis deck drawn by the app. Charges, breaches and the end of the game come later. Available in English and French, and works offline once installed.

Each screen has its own layout for each device: on a phone, everything is within reach of the thumb; on a tablet or a computer, the whole table is visible at once.

> Status: project foundation only. The planned features are listed in [TODO.md](TODO.md).

## Stack

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · Zustand · Zod · vite-plugin-pwa · Vitest + Testing Library · ESLint + Prettier

The code follows clean architecture and SOLID principles; see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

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

## Run with Docker

Each release publishes one image for `linux/amd64`, `linux/arm64` and `linux/arm/v7` at `ghcr.io/bruneltristan/aeon-s-end-companion`; Docker pulls the right variant automatically.

[compose.yaml](compose.yaml) needs two values per installation, best kept in a `.env` file next to it:

```env
PORT=9000
IMAGE_DIGEST=sha256:<digest from the release notes>
```

```bash
docker compose up -d     # then open http://<host>:9000
```

- **`PORT`**: the port to open on the host; each installation picks its own. `compose.yaml` maps it to port 8080, on which the container always listens.
- **`IMAGE_DIGEST`**: each [GitHub release](https://github.com/BrunelTristan/Aeon-s-End-Companion/releases) lists the digest of its image. Pinning the digest rather than a tag such as `latest` guarantees you run exactly the released image: a tag can be re-pointed by anyone who obtains push rights to the registry, a digest cannot.

### Upgrade

Replace `IMAGE_DIGEST` in `.env` with the digest of the newer release, then run `docker compose up -d`.

### Verify the image

Release images are signed with [GitHub artifact attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds). To check that an image was built by this repository's workflows, install the [GitHub CLI](https://cli.github.com), sign in with `gh auth login`, then run:

```bash
gh attestation verify \
  oci://ghcr.io/bruneltristan/aeon-s-end-companion@sha256:<digest> \
  --repo BrunelTristan/Aeon-s-End-Companion
```

The command fails if the image has no valid attestation. Releases whose notes do not include this command predate signing and cannot be verified.

### Other ways to run it

To build the image from source, replace the `image:` line in `compose.yaml` with `build: .` and run `docker compose up -d --build`.

Without Compose: `docker run -d -p 9000:8080 ghcr.io/bruneltristan/aeon-s-end-companion@sha256:<digest>`.

## Releases

```bash
npm version minor          # or patch / major: bumps package.json and creates the vX.Y.Z tag
git push --follow-tags
```

The tag triggers [.github/workflows/release.yml](.github/workflows/release.yml), which:

1. Runs the full CI.
2. Pushes the multi-arch image to GitHub Container Registry.
3. Creates a GitHub release with the zipped static build and the image digest to pin in `.env`.

## Contributing

`main` is protected: for now only the repository owner can push to it (see [.github/rulesets/](.github/rulesets/)). Suggestions and bug reports are welcome as issues.

## Licence

[MIT](LICENSE).

## Credits

Aeon's End is designed by Kevin Riley and published by Indie Boards & Cards. This is an unofficial fan project, not affiliated with the publishers.

The app icon combines two pieces of Aeon's End artwork taken from the [Aeon's End wiki](https://aeonsend.wiki.gg): an opened breach token and the aether symbol (built by `scripts/build-app-icon.js`). Card texts show the same aether symbol, redrawn as a vector icon (`AetherIcon` in `src/presentation/components/icons.tsx`). This artwork belongs to its rights holders (Action Phase Games, Indie Boards & Cards) and is **not** covered by this project's MIT licence.
