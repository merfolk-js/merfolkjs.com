/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended'],
  plugins: ['stylelint-plugin-use-baseline'],
  // Stylelint does not read .gitignore. tokens.css is copied from merfolk-js/brand as it is.
  ignoreFiles: ['dist/**', '.astro/**', '.worktrees/**', 'node_modules/**'],
  rules: {
    // CSS features outside the browser support target, Baseline 2025. See docs/browser-support.md,
    // and keep it in step with `browserslist` in package.json and the ESLint rule.
    'plugin/use-baseline': [true, { available: 2025 }],
  },
};
