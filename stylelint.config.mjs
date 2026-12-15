/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended'],
  // Stylelint does not read .gitignore. tokens.css is copied from merfolk-js/brand as it is.
  ignoreFiles: ['dist/**', '.astro/**', '.worktrees/**', 'node_modules/**'],
};
