import js from '@eslint/js';
import globals from 'globals';

// The game is plain browser ES modules; the hand-in program and dev server are
// TypeScript and are checked by `tsc -p tsconfig.json` instead.
export default [
  js.configs.recommended,
  {
    files: ['game/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      // Canvas callbacks receive coordinates the handler may not need.
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
