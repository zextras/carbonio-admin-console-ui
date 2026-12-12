import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['TestsLogic/**/*.ts', 'ApplicationLogic/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { playwright },
    rules: {
      'playwright/no-wait-for-timeout': 'error',
    },
  },
];
