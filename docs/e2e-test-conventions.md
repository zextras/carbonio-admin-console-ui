# E2E Test Conventions (Playwright)

How to write and review the end-to-end tests in `packages/e2e`: Playwright tests that drive the
admin console against a real Carbonio server, with nothing mocked. Read this before adding or
changing a spec, a screen helper (`ApplicationLogic/Admin/AdminUILogic/**`) or a SOAP helper
(`ApplicationLogic/Admin/AdminApiLogic/**`). `packages/e2e/README.md` explains how to run the
suite, the fixtures, the locks and the accounts; this file is the rulebook.

Rule IDs (`PW..` from the Playwright documentation, `R..` from the repository) are stable:
reviews and violation reports cite them.

Sources: Playwright docs for the installed `@playwright/test` 1.66.0 (Best Practices, Locators,
Assertions, Auto-waiting, Isolation, Authentication, API testing, Fixtures, Parallelism,
Retries), eslint-plugin-playwright 2.12.3, and `packages/e2e/README.md`.

## Before you write a test: does it belong here?

Respect the test pyramid. An e2e test is slow, needs a server and fails for reasons outside the
console, so it covers only what the other layers cannot prove:

| Layer                  | Covers                                                                                                                                               | Where                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Unit (jsdom)           | Pure logic, small components                                                                                                                         | `*.test.ts(x)`                                               |
| Browser (Vitest + MSW) | Every UI state and branch: filters, empty/error states, partial failures, validation, copy                                                           | `*.browser.test.tsx`, see `docs/browser-test-conventions.md` |
| **E2E (this file)**    | **The main paths against the real server**: the request the console sends is accepted, the server state really changes, the UI shows the real result | `packages/e2e/TestsLogic/**/*.spec.ts`                       |

Add a few e2e tests per feature, one per main path (create, search, the bulk action, delete...).
Leave edge cases, error copy and every UI state to the browser tests.

## Workflow

1. **Read the screen helper** of the screen you drive (`AdminUILogic/Components/...`) and the
   existing spec of that screen. Reuse members; add only what your test uses (R06).
2. **Take every role and name from the accessibility tree**, never from the `t()` default in
   the source: the console loads translations that differ from the defaults, required fields end
   in ` *`, and CSS can uppercase labels. Get the tree from `await locator.ariaSnapshot()`, the
   browser DevTools, or the `error-context.md` a failed test writes under
   `packages/e2e/test-results/run-<id>/`.
3. **Seed data over SOAP in a fixture** and delete it in the same fixture (PW03, PW05, R16).
4. **Run the test** against this checkout's console:
   `pnpm e2e:dev --grep "ATC02-09-1[456]"` (add `pnpm e2e:dev:shallow` for `@shallow` tests).
5. **Prove it is stable**: `pnpm e2e:dev --grep "<ids>" --repeat-each=5`, then run the whole
   spec file in parallel with its neighbours. A test that passes alone but fails in a full run
   lacks a lock (R15).
6. **Lint and type-check**: `pnpm lint:e2e` and `pnpm --filter @zextras/admin-ui-e2e type-check`.
   `pnpm lint` does not cover this package.
7. Update the test count in `packages/e2e/README.md`: from `packages/e2e`, run
   `npx playwright test --list --project=chromium` (the total includes the setup step).

## Part 1. Playwright rules

### Testing philosophy

- **PW01 Test user-visible behaviour, not implementation details.** No CSS classes, inline
  styles, DOM structure, `data-*` attributes, internal state or function names. They change
  without the behaviour changing.
- **PW02 Every test is isolated.** It runs alone, in any order, with its own data, storage and
  cookies, and never relies on what another test did or left.
- **PW03 Setup and teardown live in fixtures or hooks**, never at the end of the test body: a
  cleanup after a failing assertion never runs. Prefer a fixture that creates the data, `use`s
  it and deletes it (see the example below).
- **PW04 Log in once and reuse the state.** The `adminPage`, `userPage` and `secondUserPage`
  fixtures are already logged in (`TestsLogic/sessions.ts`). Log in through the UI only when the
  login itself is under test.
- **PW05 Prepare and remove server data through the API** (`AdminApiLogic/*`), not by clicking
  through the UI, unless that UI is what the test checks.
- **PW06 Control the data the test uses.** The server may hold other data (seeders, other
  workers, earlier runs). Create what you check with a unique name (`uniquePrefix(testInfo)`)
  and filter the screen down to it, e.g. type the unique prefix into the list search.
- **PW07 Do not test third parties you do not control**; mock them with `page.route()` if the
  test needs them.

### Locators

- **PW08 Use locators, never ElementHandles** (`page.$`, `page.$$`, `elementHandle()`,
  `waitForSelector()` handles). Locators auto-wait and re-resolve before every action.
- **PW09 Prefer user-facing locators**, in order: `getByRole`, `getByLabel`, `getByPlaceholder`,
  `getByText`, `getByAltText`, `getByTitle`, then `getByTestId`. CSS/XPath only if you
  absolutely must (and in admin screens, never: R02).
- **PW10 `getByRole` for interactive elements** (button, link, textbox, checkbox...);
  `getByText` only for non-interactive text.
- **PW11 Narrow with chaining and `filter()`** (`hasText`, `has`, `hasNot`), not by position.
- **PW12 No `nth()`, `first()`, `last()`.** A locator matches exactly one element (strictness).
- **PW13 Never select by visibility** (`locator.visible()`, `filter({visible})`); find a unique
  locator instead.

```ts
// Don't
await page.getByRole('checkbox').nth(2).check();
// Do: scope to the row that holds the data, then the control by its name
const row = table.getByRole('row').filter({ hasText: email });
await row.getByRole('checkbox', { name: 'Select row', exact: true }).check();
```

### Assertions

- **PW14 Web-first assertions only**: `await expect(locator).toBeVisible()`, never
  `expect(await locator.isVisible()).toBe(true)`. The same for `isChecked`, `isEnabled`,
  `textContent`, `innerText`, `getAttribute`, `count`, `inputValue`.
- **PW15 Await every Playwright call and every `expect` on a locator.** No floating promises.
- **PW16 Every test asserts something it can fail on.** A test without an assertion only checks
  that nothing threw.
- **PW17 Wait for off-page state with `expect.poll()` or `expect(...).toPass()`**, never with a
  hand-written retry loop; give `toPass` an explicit timeout.
- **PW18 Use `expect.soft`** for independent checks, so one run reports all of them (advisory).
- **PW19 Use the specific matcher**: `toHaveCount`, `toHaveLength`, `toBe` for primitives,
  `toHaveText`/`toContainText` instead of reading the text.
- **PW20 No conditional logic in a test** (`if`/`else`, ternaries, `try`/`catch` around steps)
  and no `expect` inside a condition: a test does the same thing on every run.
- **PW21 No assertions that cannot fail**: `expect(x).not.toBeHidden()` is `toBeVisible()`;
  `expect(true).toBe(true)` checks nothing.

```ts
// Server state: poll the SOAP helper, never read it once right after the click
await expect
  .poll(() => api.getCalendarResourceStatus(email), 'The resource should be closed')
  .toBe('closed');
```

### Waiting and actions

- **PW22 Never wait a fixed time** (`page.waitForTimeout()`).
- **PW23 No `waitForSelector()`, `waitForNavigation()`, `waitForLoadState('networkidle')`.**
  Assert on the element, or on the URL with `expect(page).toHaveURL()` / `page.waitForURL()`.
- **PW24 Never `{force: true}`.** If an element is not actionable, wait for the state that makes
  it actionable.
- **PW25 Interact like a user**: `click`, `fill`, `press`, `check` on locators; no
  `page.evaluate()`, `$eval` or `dispatchEvent`.
- **PW26 No magic timeouts** on a single action or assertion to make a step pass. A longer wait
  that is really needed uses a named constant from `TestsLogic/timeouts.ts` that states why.

### Organisation

- **PW27 No `test.only` committed.** `test.skip`, `test.fixme` and `test.fail` carry a reason.
- **PW28 No `page.pause()` committed.**
- **PW29 Tests run in parallel** (`fullyParallel` is on). No `test.describe.serial` or
  `mode: 'serial'`; use a lock or an ordered group instead (R15).
- **PW30 Never rely on retries.** The suite runs with none; a test that needs one is flaky.
- **PW31 Tidy structure**: unique, descriptive titles; hooks at the top of their `describe`, in
  order (`beforeAll`, `beforeEach`, `afterEach`, `afterAll`); no duplicate hooks; no deeply
  nested `describe`s; no unused locators; no `expect` outside a test, hook or helper.
- **PW32 No mutable state shared between tests** through module- or describe-level variables.
  Pass per-test data through a fixture instead of `let x` assigned in `beforeEach`.
- **PW33 Lint and type-check the tests** (`pnpm lint:e2e`, `type-check`).

## Part 2. Repository rules

### Selectors

- **R01 Locator order**: `getByRole(role, {name, exact: true})` scoped to the nearest named
  container (`getByRole('dialog', {name})`, `getByRole('table', {name})`,
  `getByRole('row').filter({hasText})`, `getByRole('region', {name})`, `getByRole('main')`...);
  `getByLabel` for form fields; `getByText`/`getByPlaceholder` for text with no interactive role;
  `getByTestId('icon: X')` only in end-user app screens.
- **R02 Never `page.locator`, `nth`, `first`, `last` or `>>`** in admin screens and specs;
  narrow the scope or `filter({has})`. If an admin console control cannot be targeted without
  them, **fix the console markup** (add the accessible name or role), not the test.
- **R03 A string name or text is always `exact: true`.** A name that changes with state is an
  anchored RegExp of its alternatives (`/^(RE-)?INIT DOMAIN$/`); data inside a RegExp goes
  through `escapeRegExp` (`adminActions.ts`).
- **R04 Never `filter({visible})`, never `page.mouse`, never `getByRole` of a markup role**
  (`img`, `strong`, `generic`, `presentation`, `none`): give the element a real role in the
  console.
- **R05 End-user screens exception**: `ApplicationLogic/Application/ApplicationUILogic/**` may use
  raw, positional or `getByTestId` locators only with a comment above each one:
  `// No accessible name in <shell|mails>: <what is missing>`.
- **R06 A screen function exposes only the members a spec or another member uses.**
  `noUnusedLocals` and the type-check enforce it; delete members nobody uses.
- **R07 No page objects.** A test calls the functions of the screen it drives
  (`domainsResourcesList(adminPage).searchInput`); no classes, managers or base test classes.

### Assertions that can fail

- **R08 A switch, radio or select is checked for its value** (`toBeChecked()`, `toHaveText()`),
  not for being visible.
- **R09 A "not visible" check follows a positive check** that the screen it looks at has rendered.
  When the element would appear asynchronously, first check the response the app decides it
  from, not a fixed wait. For lists, prefer a count that only the right state can produce:
  `toHaveCount(1)` after a search proves the filter ran, while `toBeHidden()` on the other row can
  pass during loading.
- **R10 A saved setting is checked after a reload or over SOAP**, not in the form just edited.
- **R11 A read-only field (`LabeledValue`) is read through `labeledValue(page, label)`**
  (`Components/LabeledValue.ts`).

### Waiting

- **R12 Nothing waits a fixed time.** A known-issue check (`test.fail`, `knownIssues.ts`) waits
  `KnownIssueTimeout` (or `KnownIssueLateTimeout` for what arrives with a later request) only
  after an element the bug does not hide has rendered.
- **R13 A setting changed over SOAP is read in the console only after reloading the page.**
- **R14 A sent mail is awaited on its `SendMsgRequest` response**; a copy expected in Sent is
  awaited over SOAP before the folder opens.

### Shared state and isolation

- **R15 A test that changes state other tests read** (server-wide settings, shared accounts, the
  test domain) has a lock named after that state, or runs in one of the ordered groups listed in
  the README: `test.describe('White-label theme', {lock: 'white-label'}, () => { ... })`.
- **R16 A test that creates a domain, account, resource, list, COS or other object deletes it**
  in a hook or fixture, so the next run starts clean. Name test domains
  `<uniquePrefix>test-domain.com` and test COSes with `autotest` in the name, so the setup project
  also removes leftovers. Never delete leftovers in a spec's `beforeAll`/`afterAll`: it would delete
  what parallel tests are using.
- **R17 Titles carry the test id and only the tags that select tests**:
  `ATC02-09-14. <action>. <expected result>`. `@shallow` marks render-only checks (skipped by
  `pnpm e2e`) and `@smoke` the quick-check set. Add no suite-wide tag: every test in the package
  is an admin test, so a tag on all of them selects nothing.

## Repository helpers

| Need                                                | Use                                                                                                                  |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Logged-in admin console, accounts, server addresses | fixtures in `TestsLogic/fixtures.ts`: `adminPage`, `userPage`, `accounts`, `server`                                  |
| Open a tab of the console                           | `openAdminTab(page, 'domains')` (`adminActions.ts`)                                                                  |
| Unique names per test                               | `uniquePrefix(testInfo)` (`TestsLogic/uniquePrefix.ts`)                                                              |
| Create / read / delete server data                  | `accountApi`, `deleteAdminApi`, `baseAdminApi`, `cosApi`, `delegatesApi`, `resetApi`, `toggleApi` (`AdminApiLogic/`) |
| Snackbar text                                       | `adminNotifications(page).withText(text)`, `clickAndAwaitNotification`                                               |
| RegExp with data inside                             | `escapeRegExp(text)`                                                                                                 |
| Read-only field value                               | `labeledValue(page, label)`                                                                                          |
| Long waits with a reason                            | constants in `TestsLogic/timeouts.ts`                                                                                |

## Example: a self-cleaning seeded fixture

Seed the data a test needs over SOAP, hand it to the test, and delete it afterwards, even when the
test fails (PW02, PW03, PW05, PW06, PW32, R16). Fixtures are lazy: only the tests that ask for
`resources` create any.

```ts
const test = base.extend<{ resources: SeededResources }>({
  resources: async ({ adminPage, server }, use, testInfo) => {
    const prefix = 'res' + uniquePrefix(testInfo);
    const first = seededResource(prefix, 'a', server.domain);
    const second = seededResource(prefix, 'b', server.domain);
    const api = accountApi(adminPage, server.domain);
    await Promise.all(
      [first, second].map(({ email, name }) => api.createCalendarResource(email, name)),
    );
    await use({ prefix, first, second });
    const ids = await Promise.all(
      [first, second].map(({ email }) => api.getCalendarResourceId(email)),
    );
    await Promise.all(
      ids.map((id) => deleteAdminApi(adminPage, server).deleteCalendarResource(id)),
    );
  },
});

test('ATC02-09-15. Close two resources in bulk, then undo. Both should be closed, then active again', async ({
  adminPage,
  server,
  resources,
}) => {
  const list = domainsResourcesList(adminPage);
  const api = accountApi(adminPage, server.domain);
  await list.searchInput.fill(resources.prefix);
  await list.selectRowCheckbox(resources.first.email).check();
  await list.selectRowCheckbox(resources.second.email).check();
  await list.bulkActionButton(2, 'Close').click();

  await expect.poll(() => api.getCalendarResourceStatus(resources.first.email)).toBe('closed');
  await expect.poll(() => api.getCalendarResourceStatus(resources.second.email)).toBe('closed');
});
```

## Lessons learned

- **Assert the outcome, not the copy, when the server can partially fail.** Under parallel load
  the server can fault one item of a `BatchRequest` (seen: `service.FAILURE: visiting blob digests
list for mailbox N`), and the console then correctly shows "1 succeeded, 1 failed". Check the
  rows leaving the list and the server state over SOAP; leave the exact snackbar copy to the
  browser tests.
- **A locator that stops matching can be a console bug.** When a search box with text was named
  "I'm looking for this resource… Clear search", the cause was a button inside the `<label>`.
  The fix went in the component (R02), with a browser test, not a looser locator in the e2e test.
- **Read the failure, not just the message.** `error-context.md` holds the page's ARIA snapshot at
  the moment of failure, and `trace.zip` holds every request and response: unzip it and search
  the `resources/` folder for the SOAP response before guessing.
- **Selectors and server data come from the real app.** Check names in the ARIA snapshot, and
  read SOAP response shapes from a trace, before writing a helper.

## Checklist before you hand over

- [ ] The test covers a main path that only a real server can prove (pyramid).
- [ ] Data is created over SOAP with a unique prefix and deleted in a fixture or hook.
- [ ] Every locator is role/label/text based, `exact: true`, scoped, with no `nth`/`first`/`last`.
- [ ] Every assertion is web-first or `expect.poll`, and can fail when the behaviour breaks.
- [ ] No fixed waits, no `force`, no conditionals, no shared mutable state.
- [ ] Title has the id and only `@shallow`/`@smoke` where they apply; state shared with other
      tests has a lock.
- [ ] `pnpm lint:e2e` and the e2e `type-check` pass.
- [ ] The test passes with `--repeat-each=5` and in a run with its neighbours.
- [ ] The README test count is updated.
