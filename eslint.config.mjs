import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier';
import astro from 'eslint-plugin-astro';
import baselineJs from 'eslint-plugin-baseline-js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// The browser support target: Baseline 2025. See docs/browser-support.md, and keep it in step
// with `browserslist` in package.json and `plugin/use-baseline` in stylelint.config.mjs.
const BASELINE = 2025;

export default defineConfig(
  {
    ignores: ['.astro/**', 'dist/**', 'node_modules/**', '.wrangler/**', '.worktrees/**'],
  },
  js.configs.recommended,
  // Type-aware rules (floating promises, unsafe `any`, ...) read types through the project service.
  ...tseslint.configs.recommendedTypeChecked,
  ...astro.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // astro-eslint-parser cannot resolve virtual modules such as `astro:content`, so their values
    // read as error types. `astro check` type-checks these files instead.
    files: ['**/*.astro'],
    // astro-eslint-parser does not support the project service; it reads tsconfig.json instead.
    languageOptions: { parserOptions: { projectService: false, project: true } },
    rules: {
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  {
    // A <script> in an .astro file reaches ESLint as a virtual file such as `Page.astro/1_1.ts`,
    // which the project service can't open, so without this ESLint skipped those scripts entirely.
    // They have no types to check; lint them as plain scripts.
    files: ['**/*.astro/*.{js,ts}'],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: { parserOptions: { projectService: false, project: null } },
  },
  {
    // Asymmetric matchers such as `expect.objectContaining()` are typed `any`.
    files: ['**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
    },
  },
  {
    // Plain JS has no types to check, so the type-aware rules would only report `any`.
    files: ['**/*.{js,mjs}'],
    ...tseslint.configs.disableTypeChecked,
  },
  // JavaScript features outside the Baseline target, in src/. Its <script> blocks run in visitors'
  // browsers; the rest runs at build time but is checked too, so code that moves into a script is
  // already inside the target. Config files and tests run in Node, where Baseline doesn't apply.
  {
    files: ['src/**/*.{ts,astro}'],
    plugins: { 'baseline-js': baselineJs },
    rules: {
      // The same options as the plugin's `recommended` preset, which only covers .js files.
      'baseline-js/use-baseline': [
        'error',
        {
          available: BASELINE,
          includeWebApis: { preset: 'auto' },
          includeJsBuiltins: { preset: 'auto' },
        },
      ],
    },
  },
  eslintConfigPrettier,
);
