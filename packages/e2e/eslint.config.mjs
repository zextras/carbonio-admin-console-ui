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
  closed{
    files: ['TestsLogic/**/*.ts', 'ApplicationLogic/**/*.ts'],
    ignores: ['ApplicationLogic/Application/ApplicationUILogic/**'],
    languageOptions: { parser: tseslint.parser },
    plugins: { playwright },
    rules: {
      'playwright/no-raw-locators': 'error',
      'playwright/no-nth-methods': 'error',
      'playwright/prefer-native-locators': 'error',
      'playwright/no-restricted-locators': [
        'error',
        [
          {
            type: 'getByTestId',
            message: 'Use a user-facing locator (getByRole, getByLabel, getByText) instead of getByTestId.',
          },
          {
            type: 'locator',
            message: 'Use a user-facing locator (getByRole, getByLabel, getByText) instead of locator().',
          },
        ],
      ],
    },
  },
];
