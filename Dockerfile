# syntax=docker/dockerfile:1

# ---- Build stage ----------------------------------------------------------
# Runs once on the build machine's own architecture ($BUILDPLATFORM): the output is
# static HTML/JS/CSS, identical for every target, so there is no need to emulate ARM here.
FROM --platform=$BUILDPLATFORM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts

COPY . .
ARG APP_VERSION=dev
ENV VITE_APP_VERSION=$APP_VERSION
RUN npm run build

# ---- Runtime stage --------------------------------------------------------
# Built for each target platform (linux/amd64, linux/arm64, linux/arm/v7).
# nginx-unprivileged runs as a non-root user.
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

# The listening port is chosen by whoever runs the container (see compose.yaml).
# The nginx entrypoint renders /etc/nginx/templates/*.template into conf.d at startup.
# PORT only has a fallback value so that a bare `docker run` still starts.
ENV PORT=8080
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO /dev/null "http://127.0.0.1:${PORT}/healthz" || exit 1
