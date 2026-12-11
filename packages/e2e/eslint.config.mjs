import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

// Guard for the admin e2e suite: no fixed sleeps. Wait for an element, a value
// (expect.poll) or a group of steps (toPass) instead.
export default [
  {
    files: ['TestsLogic/**/*.ts', 'ApplicationLogic/Admin/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { playwright },
    rules: {
      'playwright/no-wait-for-timeout': 'error',
    },
  },
];
