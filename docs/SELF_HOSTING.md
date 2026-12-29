# Self-hosting

How to run Aeon's End Companion on your own machine with Docker.

Each release publishes one image for `linux/amd64`, `linux/arm64` and `linux/arm/v7` at `ghcr.io/bruneltristan/aeon-s-end-companion`; Docker pulls the right variant automatically.

## Docker Compose

[compose.yaml](../compose.yaml) needs two values per installation, best kept in a `.env` file next to it:

```env
PORT=9000
IMAGE_DIGEST=sha256:<digest from the release notes>
```

```bash
docker compose up -d     # then open http://<host>:9000
```

- **`PORT`**: the port to open on the host; each installation picks its own. `compose.yaml` maps it to port 8080, on which the container always listens.
- **`IMAGE_DIGEST`**: each [GitHub release](https://github.com/BrunelTristan/Aeon-s-End-Companion/releases) lists the digest of its image. Pinning the digest rather than a tag such as `latest` guarantees you run exactly the released image: a tag can be re-pointed by anyone who obtains push rights to the registry, a digest cannot.

## Upgrade

Replace `IMAGE_DIGEST` in `.env` with the digest of the newer release, then run `docker compose up -d`.

## Verify the image

Release images are signed with [GitHub artifact attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds). To check that an image was built by this repository's workflows, install the [GitHub CLI](https://cli.github.com), sign in with `gh auth login`, then run:

```bash
gh attestation verify \
  oci://ghcr.io/bruneltristan/aeon-s-end-companion@sha256:<digest> \
  --repo BrunelTristan/Aeon-s-End-Companion
```

The command fails if the image has no valid attestation. Releases whose notes do not include this command predate signing and cannot be verified.

## Other ways to run it

To build the image from source, replace the `image:` line in `compose.yaml` with `build: .` and run `docker compose up -d --build`.

Without Compose: `docker run -d -p 9000:8080 ghcr.io/bruneltristan/aeon-s-end-companion@sha256:<digest>`.

## HTTPS, to install the app and play offline

Browsers only install a web app and keep it available offline when it is served over HTTPS (or from `localhost`). Over plain HTTP the app works, but only while the server can be reached. To get HTTPS, put the container behind a reverse proxy that holds a certificate, such as Caddy, Traefik or the one of your NAS.
