import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Clean architecture dependency rule, enforced by lint:
 *   presentation ──► application ──► domain
 *   infrastructure ──► application/domain
 *   composition (and src/main.tsx) wires everything together.
 * Inner layers never import outer ones.
 */
const layers = (names, message) => ({
  group: names.flatMap((name) => [`@${name}/*`, `**/${name}/**`]),
  message,
});

const libraries = (names, message) => ({
  group: names.flatMap((name) => [name, `${name}/*`]),
  message,
});

const UI_LIBS = ['react', 'react-dom', 'zustand'];

/** The catalogue is checked when the app is built: the players must not download what checks it. */
const NO_ZOD = {
  group: ['zod', 'zod/*', '**/catalogSchema'],
  message: 'Zod only runs in the build (scripts/catalogByLanguage.ts), never in the app.',
};

const INFRASTRUCTURE_PATTERNS = [
  layers(
    ['presentation', 'composition'],
    'Adapters implement ports; they must not know about the UI or the wiring.',
  ),
  libraries(UI_LIBS, 'Adapters must not depend on the UI framework.'),
];

export default defineConfig([
  globalIgnores(['dist', 'dev-dist', 'coverage', 'node_modules', 'docs/research']),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },

  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },

  // Randomness must go through the injected RandomSource port so that rules stay testable.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/infrastructure/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message:
            'Inject a RandomSource (domain/shared/RandomSource) instead of calling Math.random.',
        },
      ],
    },
  },

  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            layers(
              ['application', 'infrastructure', 'presentation', 'composition'],
              'The domain layer must not depend on any outer layer.',
            ),
            libraries(
              [...UI_LIBS, 'zod'],
              'The domain layer is plain TypeScript: no framework or library imports.',
            ),
          ],
        },
      ],
    },
  },

  {
    files: ['src/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            layers(
              ['infrastructure', 'presentation', 'composition'],
              'The application layer depends only on the domain and on its own ports.',
            ),
            libraries(UI_LIBS, 'Use cases must not depend on the UI framework.'),
            NO_ZOD,
          ],
        },
      ],
    },
  },

  {
    files: ['src/infrastructure/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...INFRASTRUCTURE_PATTERNS, NO_ZOD] }],
    },
  },

  {
    files: ['src/infrastructure/catalog/catalogSchema.ts', 'src/**/catalogSchema.test.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: INFRASTRUCTURE_PATTERNS }],
    },
  },

  {
    files: ['src/presentation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            layers(
              ['infrastructure', 'composition'],
              'The UI receives dependencies through AppDependencies (see DependenciesProvider), never concrete adapters.',
            ),
            NO_ZOD,
          ],
        },
      ],
    },
  },
]);
