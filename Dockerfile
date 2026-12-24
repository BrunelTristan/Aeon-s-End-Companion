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
# nginx-unprivileged runs as a non-root user and exposes port 8080. Whoever runs the
# container publishes that port on the host port of their choice (see compose.yaml).
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY docker/default.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/healthz || exit 1
