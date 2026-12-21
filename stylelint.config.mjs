/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended'],
  plugins: ['stylelint-plugin-use-baseline'],
  // An exception comment that no longer silences anything is an error, so bumping the target
  // shows which exceptions it made unnecessary.
  reportNeedlessDisables: true,
  // Stylelint does not read .gitignore. tokens.css is copied from merfolk-js/brand as it is.
  ignoreFiles: ['dist/**', '.astro/**', '.worktrees/**', 'node_modules/**'],
  rules: {
    // CSS features outside the browser support target, Baseline 2025. See docs/browser-support.md,
    // and keep it in step with `browserslist` in package.json and the ESLint rule.
    'plugin/use-baseline': [true, { available: 2025 }],
  },
};
