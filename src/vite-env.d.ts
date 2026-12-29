/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Release version injected at build time (see Dockerfile and the release workflow). */
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** catalog.json in one language, made by scripts/catalogByLanguage.ts. */
declare module 'virtual:catalog-*' {
  const data: unknown;
  export default data;
}
