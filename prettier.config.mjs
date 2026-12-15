/** @type {import("prettier").Config} */
export default {
  plugins: ['prettier-plugin-astro'],
  printWidth: 100,
  proseWrap: 'preserve',
  singleQuote: true,
  overrides: [{ files: ['*.md'], options: { singleQuote: false } }],
};
