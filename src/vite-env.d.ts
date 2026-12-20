/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Release version injected at build time (see Dockerfile and the release workflow). */
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
