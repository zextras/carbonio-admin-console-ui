import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['TestsLogic/**/*.ts', 'ApplicationLogic/**/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      // Typed rules (no-floating-promises) read the types from tsconfig.json.
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { playwright, '@typescript-eslint': tseslint.plugin },
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      // Tests assert through screen and spec helpers too: check*/expect* (checkDefaultToggleStates,
      // expectFilteredBy) and the *AndExpect*/*AndVerify*/*AndAwait* steps (reloadAndExpectEndUserDarkTheme,
      // clickAndAwaitNotification).
      'playwright/expect-expect': [
        'error',
        { assertFunctionPatterns: ['^(check|expect)[A-Z]', 'And(Expect|Verify|Await)[A-Z]'] },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
      // Output of a passing test lands between the dots of the reporter: put the detail in the message of an expect.
      'no-console': ['error', { allow: ['warn'] }],
    },
  },
  {
    // The setup project prepares the server and removes the test domains earlier runs left; it checks no behaviour.
    files: ['TestsLogic/AdminUITests/cleanup.setup.ts'],
    rules: {
      'playwright/expect-expect': 'off',
    },
  },
  {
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
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.property.name='getByRole'] > ObjectExpression:has(> Property[key.name='name'][value.type='TemplateLiteral'], > Property[key.name='name'][value.type='Literal']:not([value.regex])):not(:has(> Property[key.name='exact']))",
          message:
            'Add exact: true: without it the name matches any substring, ignoring case. Use an anchored RegExp for a name that varies.',
        },
        {
          selector:
            "CallExpression[callee.property.name=/^getBy(Text|Label|Placeholder)$/][arguments.length=1][arguments.0.type=/^(Literal|TemplateLiteral)$/]:not([arguments.0.regex])",
          message:
            'Pass {exact: true}: without it the text matches any substring, ignoring case. Use an anchored RegExp for a text that varies.',
        },
        {
          selector: "CallExpression[callee.property.name='filter'] > ObjectExpression > Property[key.name='visible']",
          message:
            'Do not filter by visibility: find the element by role and name (getByRole skips hidden elements), or assert the accessibility tree with toMatchAriaSnapshot.',
        },
        {
          selector: "MemberExpression[property.name='mouse']",
          message: 'Do not drive the mouse by coordinates: act on an element found by role and name, or use the keyboard.',
        },
        {
          selector:
            "CallExpression[callee.property.name='getByRole'][arguments.0.value=/^(img|strong|generic|presentation|none)$/]",
          message:
            'This role describes markup, not a control: give the element a real role and name in the console (a button, a heading) and find it by that.',
        },
      ],
    },
  },
];
