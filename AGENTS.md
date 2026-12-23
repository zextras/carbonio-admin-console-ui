# AGENTS.md

This file provides guidance for agentic coding assistants working in this repository.

## Development Commands

### Root Level (Turborepo)
- `pnpm install` - Install all dependencies across workspaces
- `pnpm build` - Build all packages in dependency order
- `pnpm build:dev` - Development build without caching
- `pnpm test` - Run tests across all packages
- `pnpm test:ci` - Run tests with coverage for CI
- `pnpm type-check` - TypeScript type checking across all packages
- `pnpm lint` - ESLint across all packages
- `pnpm lint:fix` - Auto-fix ESLint issues
- `pnpm lint:inspect` - Launch the ESLint Config Inspector, a visual explorer for the ESLint config at http://localhost:7777
- `pnpm type-lint` - Type check + lint combined
- `pnpm reset` - Full clean reinstall (removes node_modules, lock file, cache)
- `pnpm sonarlint` - Fetch the SonarQube report for the current PR (see "SonarLint-sensitive patterns" below; do not re-run it to verify fixes — it caches results and shows stale output)

### App/Package Specific
- `pnpm build` - SDK build (within app directory)
- `pnpm deploy` - Build and deploy (within app directory)
- `pnpm test` - Vitest run (within app directory)
- `pnpm test:watch` - Vitest with browser preview and watching (within app directory)
- `pnpm test:ci` - Vitest with coverage for CI (within app directory)

### Running a Single Test
- `pnpm vitest run <test-file>` - Run specific test file from root
- `pnpm vitest run <test-file> --reporter=verbose` - Run with verbose output
- `HEADED=true vitest run <test-file>` - Run with visible browser window
- Example: `pnpm vitest run apps/admin-ui-dashboard/src/views/dashboard/tests/license-banner.browser.test.tsx`
- From within an app: `vitest run <relative-path-to-test-file>`

### Package Management
- `pnpm add <package> --filter <appname>` - Add to specific workspace
- `pnpm add -D <package> -w` - Add dev dependency to root
- `pnpm add <package> -r` - Add to all workspaces
- `pnpm msw:init` - Regenerate all committed `mockServiceWorker.js` files; run after every `msw` version bump (MSW v3 has no postinstall). See "MSW version" in `docs/browser-test-conventions.md`

## Code Style Guidelines

### File Header
Every source file must include the SPDX license header (auto-enforced by eslint):
```typescript
/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
```
Year is auto-updated by eslint. The header is required in all files except:
- Icons (`**/icons/**/*.[jt]sx`)
- Configuration files (`**/*.config.*`)
- Templates and mocks
- Node modules, dist, build, coverage directories

### Imports
- Imports are auto-sorted by `eslint-plugin-simple-import-sort`
- External imports first, then internal, then type imports
- Use named exports, avoid default exports in React components

### TypeScript Types
- Use `type` for component Props and State (more constrained, prevents accidental extension)
- Use `interface` for public API definitions where consumers may need declaration merging
- Use `Array<SomeType>` instead of `SomeType[]` for array types
- Example: `type Items = Array<Item>` not `type Items = Item[]`
- Avoid empty interface `{}` and `Object` — they accept any non-nullish value; use `Record<string, never>` for truly empty objects

### Function Definitions
- Use arrow functions for React components, directly exported with a named export
- Use regular function declarations for all other (non-component) logic
- **Never use IIFEs** (Immediately Invoked Function Expressions) — extract to a variable or a named function instead
- Example:
  ```typescript
  // Component
  export const MyComponent = ({ title }: MyComponentProps) => {
    return <div>{title}</div>;
  };

  // Logic
  function calculateTotal(items: Array<Item>): number {
    return items.reduce((sum, item) => sum + item.price, 0);
  }
  ```

### React Compiler
- This project uses the **React Compiler** via the **oxc option** (`react({ compiler: true })` from `@vitejs/plugin-react`, backed by `oxc-transform-react`); the `babel-plugin-react-compiler` was evaluated and dismissed in favor of it
- **Do not use `useMemo` or `useCallback`** — the compiler handles memoization automatically
- Writing manual memoization hooks is redundant and linters will flag them

### React Components
- Use named exports only, no default exports
- Do not use `FC` — use arrow function consts with an explicit props type, directly exported
- Return type is inferred; do not annotate it explicitly
- Example: `export const ComponentName = ({ title }: ComponentNameProps) => { ... };`
- **Visibility belongs to the parent** — a component must not receive an `isDirty`/`isVisible`/`shouldRender`-style flag and return `null` from it. That hides the rendered structure from the call site and produces a component that lies about its own purpose. Conditionally render at the usage site instead:
  ```tsx
  // Don't — component internally decides to render nothing
  <AccountSaveCancelActions isDirty={isDirty} ... />
  // (inside the component: if (!isDirty) return null;)

  // Do — parent owns the decision, JSX reads truthfully
  {isDirty && <AccountSaveCancelActions ... />}
  ```
  Legit internal nulls are ones the component derives itself (e.g. no data after its own query), never a mirrored parent condition passed as a prop.

#### Typing Component Props
- `children?: React.ReactNode` — accepts everything React can render (preferred over `JSX.Element`)
- `style?: React.CSSProperties` — for style props
- Function props: `onClick: () => void` or `onChange: (id: number) => void`
- Event handler props: `onChange?: React.ChangeEventHandler<HTMLInputElement>`
- State setter as prop: `setState: React.Dispatch<React.SetStateAction<number>>`
- Component as prop: `view: React.ComponentType<SomeProps>`
- Optional props use `?:` suffix (e.g. `disabled?: boolean`)

#### Hooks Typing
- `useState`: type inference works for simple values; use explicit generic for nullable state:
  ```typescript
  const [user, setUser] = useState<User | null>(null);
  ```
- `useRef` for DOM elements: `useRef<HTMLDivElement>(null)` — be specific with element type
- `useRef` for mutable values: `useRef<number | null>(null)`
- `useReducer`: use discriminated unions for action types:
  ```typescript
  type Action = { type: 'increment'; payload: number } | { type: 'reset' };
  ```
- Custom hooks returning arrays: use `as const` to get tuple types instead of union arrays
- **Do not use `useMemo` or `useCallback`** — the React Compiler handles memoization

#### Context
- Create context with `null` default when there's no meaningful default:
  ```typescript
  const UserContext = createContext<User | null>(null);
  ```
- Provide a custom hook that throws if context is missing (prefer runtime checks over type assertions):
  ```typescript
  function useUser(): User {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser must be used within <UserProvider>');
    return ctx;
  }
  ```

#### Forms & Events
- Prefer inline handlers — TypeScript infers event types automatically:
  ```typescript
  <input onChange={(e) => { /* e is typed */ }} />
  ```
- For extracted handlers, use: `React.ChangeEvent<HTMLInputElement>`, `React.MouseEvent<HTMLButtonElement>`, `React.KeyboardEvent<HTMLInputElement>`, etc.
- `React.ReactNode` is the return value of a component; `React.JSX.Element` is the return value of `React.createElement`

#### Refs (React 19+)
- `ref` is a regular prop — no `forwardRef` needed
- Inherit all native element props (including ref): `React.ComponentPropsWithRef<'input'>`
- Or explicit ref typing: `ref?: React.Ref<HTMLDivElement>`

#### Component Patterns
- **Extract props from existing component:** `type Props = React.ComponentProps<typeof Button>`
- **Wrap/mirror HTML elements:** extend `React.ComponentPropsWithoutRef<'button'>`
- **Generic components:**
  ```typescript
  const List = <T,>({ items, renderItem }: { items: Array<T>; renderItem: (item: T) => React.ReactNode }) => { ... };
  ```
- **Conditional props** (one or the other, not both): use `never` — `{ foo: string; bar?: never } | { bar: string; foo?: never }`
- **Discriminated unions** for props that vary by type: `{ type: 'button'; onClick: () => void } | { type: 'link'; href: string }`

### Deprecated Layout Components
`Container`, `Row`, and `Padding` from `@zextras/ui-components` (and their `*Props` types) are **deprecated**. Do not add new usages, including in tests. They are thin wrappers over `<div>` that compile layout props into inline styles at runtime (unoverrideable without `!important`). Use a plain `<div>` with CSS modules instead:

```tsx
// Don't
<Row mainAlignment="space-between" padding={{ all: 'small' }}>...</Row>

// Do
import styles from './my-component.module.css';

<div className={styles.header}>...</div>
```

```css
/* my-component.module.css */
.header {
  display: flex;
  justify-content: space-between;
  padding: var(--padding-size-small);
}
```

Theme tokens are plain CSS variables and work directly in stylesheets:
- Colors: `var(--color-<name>-regular)` / `var(--color-<name>-<state>)`, e.g. `var(--color-gray3-regular)`
- Padding sizes: `var(--padding-size-extrasmall | small | medium | large | extralarge)`
- Border radius: `var(--border-radius)`

### Tailwind Utilities
Tailwind v4 utilities are available in every app **and in browser tests** (the vitest pipeline compiles them via `@tailwindcss/vite` in `vitest.config.base.ts` + root `tailwind.css` imported by `vitest-browser-setup.ts`; the production shell compiles the same utilities via `apps/admin-ui-bootstrap/src/index.css`).

- For tiny one-off styles (a single padding/margin/gap/color), prefer a Tailwind class over creating a `.module.css` file, e.g. `<div className="pr-md">` instead of a whole CSS module
- For anything multi-rule, keep using CSS modules (theme tokens work directly in them, see above)
- Theme tokens are mapped to Tailwind utilities by `packages/ui-components/src/theme/tailwind-theme.css`:
  - Spacing: `--spacing-xs|sm|md|lg|xl` → `--padding-size-extrasmall|small|medium|large|extralarge` (e.g. `p-sm` = `var(--padding-size-small)`)
  - Colors: `text-primary`, `bg-gray5`, … resolve to `var(--color-<name>-regular)`
- Never import `tailwindcss/preflight` — it would globally reset styles and shift screenshot baselines

Existing call sites (~3,300) are migrated incrementally. When modifying a file that still uses these components, migrate it opportunistically.

### Testing
- Always add timeout instruction when running tests: `testTimeout: 10_000` (default) or `20_000` for CI
- **Never** remove `.test.only` or `it.only` - they are intentional
- Use Vitest globals (no need to import describe, it, expect, etc.)
- Browser tests use `.browser.test.tsx` extension and run in Playwright
- Vitest 5+ matches locator text and accessible names exactly (full string, case-sensitive). Accessible names of required fields include the trailing `*` rendered by the CSS required marker (see `Input.module.css`), so match it in `getByRole`/`getByLabelText` names or use a `^`-anchored regex (e.g. `{ name: /^Name/ }`) for dynamic suffixes
- Unit tests use `.test.ts`/`.test.tsx` and run in jsdom
- Use `admin-ui-test-utils` for shared test utilities
- Full browser-test conventions (setup, locators, interactions, TanStack Form, MSW) are documented in `docs/browser-test-conventions.md`
- E2E tests (`packages/e2e`, Playwright against a real server) follow `docs/e2e-test-conventions.md`: read it before adding or changing a spec, screen helper or SOAP helper. Keep e2e to the main paths (test pyramid); every UI state belongs in browser tests
- **Never use `getByTestId`** in browser tests — it couples tests to implementation details invisible to users. Prefer user-facing selectors in this priority order:
  1. `getByRole` (e.g. `getByRole('button', { name: 'Save' })`)
  2. `getByLabelText` (e.g. `getByLabelText('Domain Name')`)
  3. `getByText` / `getByPlaceholder` (visible text content)
  4. For icon-only buttons without `aria-label`: locate the rendered icon via its visible attribute (e.g. `page.getByTestId('icon: CloseOutline')`)
- **`page.locator` does not exist** in Vitest browser mode — the `page` object from `vitest/browser` is NOT a Playwright Page. Use `page.getByRole`, `page.getByText`, `page.getByTestId`, or `userEvent` for all interactions instead.

#### Avoiding Flaky Tests

Rules distilled from real CI flakes in this repo — apply them when writing or reviewing browser tests.

**1. Never read an intercepted request right after an action — poll for it.**
A click doesn't guarantee the request has reached MSW. `await createBrowserAPIInterceptor(...)`
resolves after *handler registration*, not after a request arrives.

```tsx
// Don't — races under CI load: getLastRequest() can be undefined
await page.getByRole('button', { name: /^update$/i }).click();
const body = await (await putInterceptor).getLastRequest().json();

// Do
const interceptor = await createBrowserAPIInterceptor('put', SAML_URL, () => HttpResponse.json({}));
await page.getByRole('button', { name: /^update$/i }).click();
await expect.poll(() => interceptor.getLastRequest()).toBeTruthy();
const body = await interceptor.getLastRequest().json();
```

Same for counts: `await expect.poll(() => interceptor.getCalledTimes()).toBe(1);`.
Reading after an awaited post-response UI state (success snackbar visible, save button gone)
is already ordered and fine.

**2. Register handlers for every request the rendered view makes.**
Unhandled requests passthrough to the dev server → empty body → query errors. Per-test
`worker.use()` handlers are wiped by each file's `afterEach(resetMockWorker())`, and late
queries (retry timers, late-`enabled` hooks like `useLastLoginTimestamp`) fire in those gaps.
The shared worker ships fallback defaults (`GetAccount`, `GetInfo`, `GetCos`,
`SearchDirectory`, `/services/catalog/services`) in
`packages/test-utils/src/browser/worker/index.ts` — extend that list rather than letting a
new API leak. `Empty response from XRequest` in test output = a request went unhandled.

**3. Don't let queries outlive the test.**
Query clients from `getQueryClient()` are cleared in the root `afterAll`, cancelling pending
retries — don't create long-lived manual clients in browser tests. Hooks with custom
`retry`/`gcTime` keep retrying after teardown; their rejections surface as unhandled errors
attributed to whichever file runs *next* — a flake "in" file X often originates in an
earlier file.

**4. Never import app modules from setup files.**
`vitest-browser-setup.ts` importing anything that transitively pulls
`@zextras/ui-shared`/`@zextras/ui-components` pre-materializes those modules and silently
breaks `vi.mock('@zextras/ui-shared')` in test files ("X is not a spy or a call to a spy").
Setup files may only import dependency-free modules (e.g. `query-client-registry.ts`).

**5. Mock heavy async third-party widgets the test doesn't assert on.**
Real TinyMCE loads CDN assets and async-renders after teardown → unhandled rejections. If
the test doesn't interact with the editor, mock the wrapping component at module level:

```tsx
function MockComposer() {
  return <div>EDITOR:composer</div>;
}
vi.mock('../../composer/composer', () => ({ Composer: MockComposer }));
```

**6. Every Save test must end on an ordered post-save signal.**
Awaiting only the interceptor promise (`await modifyCosPromise`) resolves when MSW *receives*
the request — the save chain (`FlushCache` → `invalidateQueries` → refetch → `form.reset()`)
is still in flight when the test ends, and teardown races those late requests. End Save tests
on the success snackbar or the Save button disappearing:

```tsx
await page.getByRole('button', { name: 'Save' }).click();
await expect.element(page.getByText('The change has been saved successfully')).toBeVisible();
await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument();
```

When the save invalidates a query the form is built from, register the entity GET interceptor
with the SAVED values (mirroring sibling tests) — otherwise the refetch reinstates stale
defaults, the form stays dirty, and the Save-hidden wait never converges. Register such
saved-state refetch handlers AFTER `setupBrowserTest`/render so the initial mount doesn't
see them (mount-time fetches answering with the saved state silently weaken the dirty-state
scenario).

**7. SOAP catch-alls are durable — never rely on a request being unhandled.**
Shared fallbacks live in `defaultHandlers` (`packages/test-utils/src/browser/worker/index.ts`):
`GetAccount`/`GetInfo`/`GetCos`/`SearchDirectory`, `GetAllServers`/`GetAllConfig`, canned
zextras actions at `/service/admin/soap/zextras`, a lenient bare `/service/admin/soap` handler,
and a generic `/service/admin/soap/:api` catch-all returning flat `Body: {}` (resolving to
`undefined`, which component `data?.x` callbacks assume; only the named fallbacks above are
key-shaped `Body: {XResponse: {}}`). They
survive `resetMockWorker()` on purpose: requests leaked past test teardown get a valid empty
envelope instead of passthrough-empty-body errors (`Empty response from XRequest`). Per-test
interceptors registered via `createBrowserSoapAPIInterceptor` always take precedence — extend
`defaultHandlers` rather than registering catch-alls per-test. A SOAP request with no in-test
handler resolves `undefined` via the catch-all — it will NOT fail loudly, so a forgotten handler
fails silently. When adding a named key-shaped fallback (`Body: {XResponse: {}}`), `data`
resolves `{}` (not undefined) — consumers must fully optional-chain (`data?.x?.[0]`, never
`data?.x[0]`). Never call `worker.stop()` /
service-worker teardown per file: files run as parallel iframes sharing one origin-scoped
service worker.

### State Management
- Global state: Zustand stores in `store/` directories
- Server state: TanStack React Query with proper query keys
- Example query key pattern:
  ```typescript
  const accountQueryKeys = {
    all: ['account'] as const,
    info: () => [...accountQueryKeys.all, 'info'] as const,
  } as const;
  ```

### TanStack Form + React Query: Post-Save Pattern

When a form backed by TanStack Form needs to clear `isDirty` after a successful save, you must use **both** `form.reset()` and query invalidation together. Neither alone works:

- **`form.reset()` alone** → `isDirty` stays `true` (defaults unchanged) or values revert (if defaults updated and `!isTouched`)
- **Query invalidation alone** → `isDirty` stays `true` (`isTouched` is still `true`, so `formApi.update()` never triggers a `baseStore` change, and `isDefaultValue` is never recomputed)

**Correct pattern:**
```typescript
// 1. Reset form values to saved state AND clear isTouched
form.reset(value, { keepDefaultValues: true });
// 2. Invalidate the query so refetch updates the form's internal defaults
queryClient.invalidateQueries({ queryKey: myQueryKeys.config(id) });
```

**Why this works:** `form.reset(value, { keepDefaultValues: true })` clears `isTouched` to `false`. When the refetch completes, `formApi.update(opts)` runs with new `defaultValues`. Since `!isTouched` is now `true`, `shouldUpdateValues` is `true`, which triggers a `baseStore` change. This causes `isDefaultValue` to recompute against the new defaults → `isDirty` becomes `false`.

**Query hook requirement:** Add `placeholderData: keepPreviousData` to prevent loading-spinner flashes during refetch and cross-entity navigation:
```typescript
import { keepPreviousData, useQuery } from '@tanstack/react-query';
// ...
placeholderData: keepPreviousData,
```

**Reference implementation:** `apps/admin-ui-storage/src/views/hsm/hsm-setting-panel.tsx` (HSM Settings), `apps/admin-ui-backup/src/views/backup/server-advanced/server-advanced.tsx` (Server Advanced)

### API Calls
- Use `soapFetch` for SOAP API calls
- Service files contain API request functions
- React Query hooks wrap service functions with caching and refetching
- Error handling: use snackbar feedback for user-facing errors

### SonarLint-sensitive patterns
`pnpm sonarlint` reports these rules on PRs — write code that avoids them from the start. S6819, S6759 and S7780 are also enforced by `pnpm lint` (non-test sources only, like Sonar), so they fail locally without waiting for the SonarQube analysis:
- **No component definitions inside components** (S6478): define subcomponents at module level. When they must capture parent data (handlers, values), use a module-level *factory* (`function createXButtons(dep) { return function XButton() {...} }`) or pass data as props. This applies to `CustomIcon`-style render props too.
- **No array-index keys** (S6479): key by a stable id (`item.id ?? item.label`), never `` `list${index}` ``.
- **`.find(…)` over `.filter(…)[0]`** (S7750).
- **Combine consecutive multi-argument calls** (S7778): `Array#push`/`unshift`, `classList.add`/`remove`, and `importScripts` accept multiple args — merge consecutive calls on the same target (`arr.push(1); arr.push(2)` → `arr.push(1, 2)`; `el.classList.add('a'); el.classList.add('b')` → `el.classList.add('a', 'b')`).
- **No negated conditions with an else branch** (S7735): `if (!a) { … } else { … }` and `!a ? x : y` are harder to read — invert the condition and swap the branches (`if (a) { … } else { … }`, `a ? y : x`). Negation without an else (`if (!a) { … }`) is fine.
- **`??` over undefined-check ternaries** (S6606).
- **`replaceAll()` / regex literals** over `new RegExp(...)` + `replace` (S6325/S7781).
- **`String.raw` over escaped backslashes** (S7780, lint: `local/prefer-string-raw`): write ``String.raw`\5c` `` instead of `'\\5c'`. Strings ending in `\` and positions that require a plain literal (object keys, import sources) are exempt.
- **Native elements over ARIA roles** (S6819, lint: `local/prefer-tag-over-role`): never put a `role` on an HTML element that has a native equivalent — `<fieldset>` instead of `div role="group"` (reset its UA `margin`, `padding`, `border` and `min-width`), `<dl>`/`<dt>`/`<dd>` instead of `role="term"`/`role="definition"`, `<dialog>` instead of `role="dialog"`, `<output>` instead of `role="status"`, `<input type="radio">` / `<input type="checkbox">` instead of `role="radio"` / `role="checkbox"`, and a real `<button type="button">` instead of `div role="button"` + manual `onKeyDown` (add button-reset CSS). Keep `aria-label`/`aria-labelledby` so the accessible name — and the role-based tests — stay the same. Roles set on React components or custom elements are not reported.
- **Alias repeated union types** (S4323): `type QuotaLimitValue = number | 'unlimited' | undefined;` once, use everywhere.
- **`globalThis` over `window`** (S7764).
- **Cognitive complexity ≤ 15 per function** (S3776): extract duplicated if/else branches into module-level pure helpers with lookup tables; keep components as thin orchestrators.
- **Destructure `useState` into matching names** (S6754): value and setter must share their name stem (`x` / `setX`).
- **Read-only props on `function`-declared components** (S6759, lint: `sonarjs/prefer-read-only-props`): every prop of a `function Component({ … }: Props)` must be `readonly` — mark each property, or wrap the type in `Readonly<…>` when it extends something you do not own (e.g. `React.HTMLAttributes`). Props types imported from another file count too.
- **No single-child fragments** (S6749) and **no identical duplicate functions** (S4144 — merge them).

### Formatting (Prettier)
- Print width: 100
- Single quotes: true
- Trailing commas: all

### ESLint Rules
Key enforced rules:
- `simple-import-sort/imports` - Auto-sorted imports
- `unused-imports/no-unused-imports` - No unused imports
- `react-hooks/rules-of-hooks` - Proper hooks usage
- `@typescript-eslint/no-explicit-any` - Warn, avoid `any`
- `no-console` - Error (allow `console.error` only)
- **Never use `eslint-disable` comments** (line, block, or file level) — not even in tests or type declarations. A disable is a symptom of a bigger problem: solve the root cause instead (fix the dependency array, restructure the effect, derive the state, or type it properly). If a rule feels impossible to satisfy, escalate the design rather than suppressing the lint.

#### Exploring the ESLint config
Run `pnpm lint:inspect` to launch the ESLint Config Inspector at http://localhost:7777 — a visual explorer of the flat config in `eslint.config.js`: every rule, config block, and plugin, with the file globs each applies to. It live-reloads when the config changes. Use it when tuning rules, reviewing PRs that touch `eslint.config.js`, or getting oriented on which rules apply to a given file type.

### Naming Conventions
- Components: PascalCase (`MyComponent`)
- Functions: camelCase (`calculateTotal`)
- Constants: UPPER_SNAKE_CASE (`API_BASE_URL`)
- Types: PascalCase (`UserProfile`)
- Hooks: camelCase with `use` prefix (`useUserData`)

### Error Handling
- User-facing errors: show snackbar via `useSnackbar()`
- API errors: check `data?.status`, `data?.error`, `err?.message`
- Provide fallback messages from i18n

### Workspace Structure
- `apps/*` - 12 admin modules (bootstrap, domains, backup, etc.)
- `packages/*` - Shared packages (ui-components, sdk, test-utils)
- Apps import TypeScript source directly from `@zextras/ui-components` (no build needed)
- Workspace dependencies use `workspace:*` protocol

### Priority Notes
When multiple skills apply, use this order:
1. Process skills first (brainstorming, debugging)
2. Implementation skills second (frontend-design, etc.)

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
