import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

export default [
  {
    ignores: [
      'dist/',
      'node_modules/',
      '.astro/',
      '.lighthouseci/',
      'reports/',
      'shots/',
      'public/',
      // Vendored legacy static assets, not part of the Astro build.
      'assets/',
      'skills/',
      '**/*.d.ts',
    ],
  },

  // Baseline rules for every JS/TS file in the project.
  js.configs.recommended,

  // Node-side scripts (build helpers, audits).
  {
    files: ['scripts/**/*.mjs', '*.mjs', '*.config.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-console': 'off',
    },
  },

  // The Playwright capture helpers run their page.evaluate callbacks inside the
  // browser, so those blocks legitimately reference DOM globals.
  {
    files: ['scripts/screenshots.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },

  // Astro components: browser-side script blocks plus the TS frontmatter.
  ...astro.configs.recommended,
  {
    files: ['**/*.astro'],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.astro'],
      },
    },
    rules: {
      // Layout-only components legitimately take an `Alt`-less decorative image.
      'astro/no-unused-css-selector': 'off',
    },
  },

  // TypeScript sources.
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['**/*.ts'],
  })),
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
];
