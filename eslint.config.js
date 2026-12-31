import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactCompiler from 'eslint-plugin-react-compiler';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import testingLibrary from 'eslint-plugin-testing-library';
import importX from 'eslint-plugin-import-x';
import reactYouMightNotNeedAnEffect from 'eslint-plugin-react-you-might-not-need-an-effect';
import sonarjs from 'eslint-plugin-sonarjs';
import unicorn from 'eslint-plugin-unicorn';

import noticeConfig from './notice.config.js';

function toSeverity(rules, severity) {
  return Object.fromEntries(Object.keys(rules).map((rule) => [rule, severity]));
}

const useStateSymmetricNaming = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'useState results must be destructured into a symmetric value/setter pair (Sonar S6754)',
    },
    schema: [],
    messages: {
      asymmetric:
        "Rename this setter to 'set{{value}}' so the useState pair is symmetric (Sonar S6754).",
    },
  },
  create(context) {
    function isUseStateCall(node) {
      if (!node.init || node.init.type !== 'CallExpression') return false;
      const callee = node.init.callee;
      return (
        (callee.type === 'Identifier' && callee.name === 'useState') ||
        (callee.type === 'MemberExpression' && callee.property.name === 'useState')
      );
    }
    return {
      VariableDeclarator(node) {
        if (!isUseStateCall(node)) return;
        if (!node.id || node.id.type !== 'ArrayPattern') return;
        const [value, setter] = node.id.elements;
        if (!value || value.type !== 'Identifier' || !setter || setter.type !== 'Identifier') {
          return;
        }
        const expected = `set${value.name.charAt(0).toUpperCase()}${value.name.slice(1)}`;
        if (setter.name !== expected) {
          context.report({ node: setter, messageId: 'asymmetric', data: { value: value.name } });
        }
      },
    };
  },
};

const preferOptionalChaining = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'A nullish guard followed by an optional chain is redundant — use the optional chain alone (Sonar S6582)',
    },
    schema: [],
    messages: {
      preferOptionalChain:
        "Prefer using an optional chain expression instead: '{{guard}} && {{guard}}?.{{prop}}' can simply be '{{guard}}?.{{prop}}' (Sonar S6582).",
    },
  },
  create(context) {
    function isOptionalMemberOf(node, name) {
      return (
        node.type === 'MemberExpression' &&
        node.optional === true &&
        !node.computed &&
        node.property.type === 'Identifier' &&
        node.object.type === 'Identifier' &&
        node.object.name === name
      );
    }
    return {
      LogicalExpression(node) {
        if (node.operator !== '&&') return;
        const guard = node.left;
        if (guard.type !== 'Identifier') return;
        const target =
          node.right.type === 'ChainExpression' ? node.right.expression : node.right;
        if (isOptionalMemberOf(target, guard.name)) {
          context.report({
            node: node.right,
            messageId: 'preferOptionalChain',
            data: { guard: guard.name, prop: target.property.name },
          });
        }
      },
    };
  },
};

const intrinsicElementPattern = /^[a-z][a-z0-9]*$/;

// SonarQube S6819 is eslint-plugin-jsx-a11y's `prefer-tag-over-role`, but Sonar only reports
// the ARIA `role` when it sits on an intrinsic HTML element: roles set on React components
// (<Container role="group">) or custom elements (<ds-text role="term">) are not reported.
// This wrapper runs the upstream rule unchanged and forwards only those intrinsic-element
// reports, so lint flags exactly what Sonar would flag.
const preferTagOverRole = {
  meta: jsxA11y.rules['prefer-tag-over-role'].meta,
  create(context) {
    const intrinsicOnlyContext = Object.create(context, {
      report: {
        value: (descriptor) => {
          const name = descriptor.node?.name;
          if (name?.type === 'JSXIdentifier' && intrinsicElementPattern.test(name.name)) {
            context.report(descriptor);
          }
        },
      },
    });
    return jsxA11y.rules['prefer-tag-over-role'].create(intrinsicOnlyContext);
  },
};

const BACKSLASH = '\\';

function unescapeBackslash(text, quote = '') {
  return text.replaceAll(/\\([\\'"])/g, (escaped, char) =>
    char === BACKSLASH || char === quote ? char : escaped,
  );
}

// Positions where the grammar only accepts a plain string literal, so `String.raw` is not an
// option (module specifiers, non-computed keys, directives, TS literal types, JSX attributes).
function isStringLiteralRequired(node) {
  const { parent } = node;
  const isNonComputedKey =
    ['Property', 'MethodDefinition', 'PropertyDefinition', 'TSPropertySignature'].includes(
      parent.type,
    ) &&
    parent.key === node &&
    !parent.computed;
  return (
    isNonComputedKey ||
    ('directive' in parent && parent.type === 'ExpressionStatement') ||
    (parent.type === 'TSEnumMember' && parent.id === node) ||
    (parent.type === 'TSModuleDeclaration' && parent.id === node) ||
    (parent.type === 'ImportAttribute' && (parent.key === node || parent.value === node)) ||
    ('source' in parent && parent.source === node) ||
    [
      'TSLiteralType',
      'JSXAttribute',
      'TSExternalModuleReference',
      'ImportSpecifier',
      'ExportSpecifier',
    ].includes(parent.type)
  );
}

function isConstAssertion(node) {
  const { parent } = node;
  return (
    ['TSAsExpression', 'TSTypeAssertion'].includes(parent.type) &&
    parent.typeAnnotation.type === 'TSTypeReference' &&
    parent.typeAnnotation.typeName.type === 'Identifier' &&
    parent.typeAnnotation.typeName.name === 'const'
  );
}

// SonarQube S7780 is eslint-plugin-unicorn's `prefer-string-raw`. The plugin is not a
// dependency, so this ports its detection: a single-line string (or untagged template) whose
// only escapes are `\\` must use `String.raw` instead. A trailing backslash cannot be written
// with `String.raw`, so those strings are skipped, as upstream does.
const preferStringRaw = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Prefer the `String.raw` tag to avoid escaping `\\` (Sonar S7780)',
    },
    schema: [],
    messages: {
      preferStringRaw: '`String.raw` should be used to avoid escaping `\\` (Sonar S7780).',
    },
  },
  create(context) {
    function isExempt(node) {
      return isStringLiteralRequired(node) || isConstAssertion(node);
    }
    return {
      Literal(node) {
        if (typeof node.value !== 'string' || isExempt(node)) return;
        const { raw } = node;
        const skip =
          raw.at(-2) === BACKSLASH ||
          !raw.includes(BACKSLASH + BACKSLASH) ||
          raw.includes('`') ||
          raw.includes('${') ||
          node.loc.start.line !== node.loc.end.line;
        if (skip) return;
        if (unescapeBackslash(raw.slice(1, -1), raw.charAt(0)) !== node.value) return;
        context.report({ node, messageId: 'preferStringRaw' });
      },
      TemplateLiteral(node) {
        const isTagged = node.parent.type === 'TaggedTemplateExpression' && node.parent.quasi === node;
        if (isTagged || isExempt(node)) return;
        const { quasis } = node;
        const hasEscapes = quasis.some(({ value }) => value.cooked !== value.raw);
        const onlyBackslashEscapes = quasis.every(
          ({ value }) =>
            typeof value.cooked === 'string' &&
            value.cooked.at(-1) !== BACKSLASH &&
            unescapeBackslash(value.raw) === value.cooked,
        );
        if (hasEscapes && onlyBackslashEscapes) {
          context.report({ node, messageId: 'preferStringRaw' });
        }
      },
    };
  },
};

// SonarQube S6749 is eslint-plugin-react's `jsx-no-useless-fragment` (with `allowExpressions`),
// except that Sonar does not report empty fragments (`<></>`). This wrapper runs the upstream rule
// unchanged and forwards every other report, so lint flags exactly what Sonar would flag.
const noUselessFragment = {
  meta: react.rules['jsx-no-useless-fragment'].meta,
  create(context) {
    const nonEmptyOnlyContext = Object.create(context, {
      report: {
        value: (descriptor) => {
          const node = descriptor.node;
          if (node?.type === 'JSXFragment' && node.children.length === 0) return;
          context.report(descriptor);
        },
      },
    });
    return react.rules['jsx-no-useless-fragment'].create(nonEmptyOnlyContext);
  },
};

const localPlugin = {
  rules: {
    'use-state-symmetric-naming': useStateSymmetricNaming,
    'prefer-optional-chaining': preferOptionalChaining,
    'prefer-tag-over-role': preferTagOverRole,
    'prefer-string-raw': preferStringRaw,
    'no-useless-fragment': noUselessFragment,
  },
};

export default defineConfig(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  {
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },

  // global ignores
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/dist-types/**',
    '**/build/**',
    '**/coverage/**',
    'package/**',
    '**/*vitest*',
    '**/*.config.*',
    '**/.prettierrc.js',
    '**/.reuse/template.js',
    '**/fileTransformer.js',
  ]),

  // default strict config: applies to all files
  {
    plugins: {
      'react-compiler': reactCompiler,
      'jsx-a11y': jsxA11y,
      'react-you-might-not-need-an-effect': reactYouMightNotNeedAnEffect,
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
      'import-x': importX,
      sonarjs,
      local: localPlugin,
    },
    linterOptions: { reportUnusedDisableDirectives: 'error', reportUnusedInlineConfigs: 'error' },
    settings: { react: { version: 'detect' } },
    rules: {
      'no-console': ['error', { allow: ['error'] }],
      'prefer-const': 'error',
      curly: ['error', 'multi-line', 'consistent'],
      'default-case': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'import-x/no-duplicates': 'error',
      'react-compiler/react-compiler': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              importNames: ['useMemo', 'useCallback', 'memo'],
              message:
                'React Compiler memoizes automatically — see AGENTS.md "React Compiler". Use plain values/functions.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.name='useMemo']",
          message: 'React Compiler memoizes automatically — use a plain value. See AGENTS.md.',
        },
        {
          selector: "CallExpression[callee.name='useCallback']",
          message: 'React Compiler memoizes automatically — use a plain function. See AGENTS.md.',
        },
        {
          selector:
            "CallExpression[callee.type='MemberExpression'][callee.property.name='useMemo']",
          message: 'React Compiler memoizes automatically — use a plain value. See AGENTS.md.',
        },
        {
          selector:
            "CallExpression[callee.type='MemberExpression'][callee.property.name='useCallback']",
          message: 'React Compiler memoizes automatically — use a plain function. See AGENTS.md.',
        },
        {
          selector: "CallExpression[callee.object.name='React'][callee.property.name='memo']",
          message:
            'React Compiler memoizes automatically — export a plain component. See AGENTS.md.',
        },
        {
          selector: 'TemplateLiteral TemplateLiteral',
          message:
            'Nested template literals are not allowed (Sonar S4624) — extract the inner template into a variable.',
        },
      ],
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
        },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      'sonarjs/cognitive-complexity': ['error', 15],
      'sonarjs/cyclomatic-complexity': ['warn', { threshold: 20 }],
      'sonarjs/no-duplicate-string': 'warn',
      'sonarjs/no-identical-functions': 'error',
      'sonarjs/no-collapsible-if': 'error',
      'sonarjs/no-duplicated-branches': 'error',
      'sonarjs/no-all-duplicated-branches': 'error',
      'sonarjs/no-identical-conditions': 'error',
      'sonarjs/no-redundant-jump': 'error',
      'sonarjs/no-unused-collection': 'error',
      'sonarjs/no-small-switch': 'error',
      'sonarjs/no-redundant-boolean': 'error',
      'sonarjs/prefer-single-boolean-return': 'error',
      'sonarjs/no-inverted-boolean-check': 'error',
      'sonarjs/no-element-overwrite': 'error',
      'sonarjs/prefer-specific-assertions': 'error',
      'local/use-state-symmetric-naming': 'error',
      'local/prefer-optional-chaining': 'error',
      ...jsxA11y.configs.recommended.rules,
      ...reactYouMightNotNeedAnEffect.configs.strict.rules,
    },
  },

  // SonarQube rules that lint must catch before the SonarQube analysis runs. The scope mirrors
  // `sonar.sources`: Sonar never analyses tests, test helpers and mocks, so neither does this
  // block (it also keeps the dozens of test-only `readonly` props findings out of lint).
  {
    files: ['packages/*/src/**/*.{ts,tsx}', 'apps/*/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.*', '**/tests/**', '**/mocks/**'],
    plugins: { unicorn },
    rules: {
      // SonarQube S6819: use the native HTML element instead of an equivalent ARIA role
      'local/prefer-tag-over-role': 'error',
      // SonarQube S6759: `function`-declared components must have read-only props
      'sonarjs/prefer-read-only-props': 'error',
      // SonarQube S7780: use `String.raw` instead of escaping `\`
      'local/prefer-string-raw': 'error',
      // SonarQube S6749: a fragment with only one child is redundant
      'local/no-useless-fragment': ['error', { allowExpressions: true }],
      // SonarQube S7765: use `.includes()` instead of `.some()`/`.indexOf()` to check existence
      'unicorn/prefer-includes': 'error',
      // SonarQube S7776: use a `Set` and `.has()` for arrays only used to check existence
      'unicorn/prefer-set-has': 'error',
      // SonarQube S7721: declare functions in the outermost scope they can live in (like Sonar,
      // arrow functions are not checked)
      'unicorn/consistent-function-scoping': ['error', { checkArrowFunctions: false }],
      // SonarQube S8786: no regular expression with super-linear backtracking
      'sonarjs/super-linear-regex': 'error',
    },
  },

  // test overrides
  // testing-library rules on unit tests, warn until existing findings are addressed
  {
    files: ['packages/*/src/**/*.{ts,tsx}', 'apps/*/src/**/*.{ts,tsx}'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'warn',
      '@typescript-eslint/no-base-to-string': 'warn',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },

  {
    files: ['**/*.test.*', '**/tests/**'],
    plugins: { 'testing-library': testingLibrary },
    rules: {
      ...toSeverity(testingLibrary.configs['flat/react'].rules, 'warn'),
      'sonarjs/no-duplicate-string': 'off',
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/await-thenable': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
    },
  },
  // browser tests use the vitest/browser page API instead of testing-library
  {
    files: ['**/*.browser.test.*'],
    rules: toSeverity(testingLibrary.configs['flat/react'].rules, 'off'),
  },

  // license headers (notice plugin), with icon files exempt
  noticeConfig,
  {
    files: ['**/icons/**/*.[jt]sx'],
    rules: {
      'notice/notice': 'off',
    },
  },

  // ui-shared: only logging and minor type-lint downgrades
  {
    files: ['packages/ui-shared/**'],
    rules: {
      'no-console': ['error', { allow: ['error', 'warn'] }],
      '@typescript-eslint/no-unused-expressions': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-unsafe-function-type': 'warn',
    },
  },
);
