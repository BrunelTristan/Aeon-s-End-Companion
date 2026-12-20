/** English is the reference language: every other dictionary must provide the same keys. */
export const en = {
  app: {
    title: "Aeon's End Companion",
    tagline: 'Set up your games to defend Gravehold.',
    version: 'Version',
  },
  language: {
    label: 'Language',
    en: 'English',
    fr: 'Français',
  },
  home: {
    setupTitle: 'Set up a game',
    setupDescription: 'Collection, market, nemesis and mages.',
    tableTitle: 'At the table',
    tableDescription: 'Turn order, Gravehold, nemesis and mage health.',
    comingSoon: 'Coming soon',
  },
} as const;

type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

export type Messages = Widen<typeof en>;
