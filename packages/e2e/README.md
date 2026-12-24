# Admin console end-to-end tests

Playwright tests of the admin console against a real Carbonio server. Nothing is mocked, so the tests need a real server: a k3d cluster or a QA server.

## Run

Start the local k3d of the `carbonio-k3d` repository, then from the repository root:

```bash
pnpm install
pnpm --filter @zextras/admin-ui-e2e e2e:browsers
pnpm e2e
```

`pnpm e2e` runs every test in Chromium, against the local k3d, without browser windows. The arguments after it go to Playwright: a file, `--grep=@smoke`, `--max-failures=1` to stop at the first failure, `--headed` to watch the browsers, `--ui`, `--workers=N`, `--retries=1`. Other browsers: `pnpm --filter @zextras/admin-ui-e2e e2e --project=firefox`.

### Which console the tests run against

`pnpm e2e` tests whatever console k3d serves now. Two commands make it this checkout's, and take the same Playwright arguments:

- `pnpm e2e:dev` — fast, for writing and fixing tests. The admin console comes from the Vite dev server of this checkout at `http://localhost:3001` (`ADMIN_UI_URL` to change it), which proxies the server calls to k3d; logins, SOAP and the end-user app stay on k3d. Nothing is deployed. Playwright starts the dev server if it is not running and stops it after the run; one already running is reused, and the `setup` project stops the run if it belongs to another checkout. It is a development build behind a proxy that rewrites cookies, redirects and URLs in responses, so a test that fails only here (login, logout, white-label URLs) is not necessarily a console bug.
- `pnpm e2e:k3d` — the deployed build, before merging. If k3d does not serve this checkout's console, it deploys it first: `make upgrade` in carbonio-k3d with `ADMIN_CONSOLE_UI_DIR` set to this checkout, a restart of the mailbox, and a wait until the mailbox is ready (several minutes). It then records the source and the image in the `admin-ui-e2e-deployment` ConfigMap of the cluster, and the next run skips the deploy while the source outside `packages/e2e`, `docs` and `*.md` is unchanged (uncommitted and untracked files count) and k3d still serves that image. `--deploy` deploys anyway.

Like `pnpm e2e`, both leave out the `@shallow` tests. `pnpm e2e:dev:shallow` and `pnpm e2e:k3d:shallow` run every test, `@shallow` included, like `pnpm e2e:shallow`; add `--grep=@shallow` for only those, or `--grep=@smoke` for the smoke tests (all of which are `@shallow`).

All four are `scripts/e2e-k3d.mjs`, plain Node, so they run the same on Linux and macOS. They find carbonio-k3d in `CARBONIO_K3D_DIR`, then next to this repository, and use its `.tools/bin/kubectl` if it has one.

Always run the suite through `pnpm e2e` or `pnpm --filter`, or from this folder with `npx playwright test`. It runs the scripts in `scripts/` relative to the working directory, so running it from the repository root in another way will not find them.

The defaults are in `playwright.config.ts`; each can be set in the environment instead:

- `STAGING`, the address of the web app: `https://localhost/`. The admin server is the same address on port 6071.
- `ADMIN_UI_URL`, where the browser opens the admin console when it is not the admin server: set by `pnpm e2e:dev`.
- `DOMAIN`, the mail domain of the test accounts: `demo.zextras.io`.
- The k3d server certificate is signed by the team CA, so on `localhost` the suite passes `<carbonio-k3d>/certs/zextras-dev-ca.crt` to Node. It looks for the `carbonio-k3d` checkout in `CARBONIO_K3D_DIR`, then next to this repository; if neither has the certificate the run stops and says where it looked. `NODE_EXTRA_CA_CERTS` set by hand wins.
- Workers: half of the machine's cores, at most 24. Each worker logs in with three test accounts of its own (`TestsLogic/testAccounts.ts`), and the accounts in `TestData/PlaywrightProjectsData.json` that no test uses by name are enough for 24. More workers fail with a message.
- Login state is built in memory (`TestsLogic/sessions.ts`); nothing is written to disk.
- No retries: a failure shows at once.
- Traces of failed tests go to `test-results/run-<id>/`, a folder per run; a run deletes the folders of earlier runs.
- One run at a time: a run started while another is in progress on the machine stops before its first test (`TestsLogic/runLock.ts`). Two runs at once would share the test accounts and the server settings and fail each other's tests.
- The terminal shows one dot per test. Each run also writes an HTML report, with the error, steps and trace of every failed test, to `playwright-report/`, replacing the previous one; `pnpm e2e:report` opens it in the browser.

Many workers also need two mailbox limits lifted, which carbonio-k3d does; a k3d created before those changes gets them with `pnpm e2e:k3d --deploy` (a plain `make upgrade` without `ADMIN_CONSOLE_UI_DIR` would switch the console back to the registry one):

- The DoS filter allows 100 requests a second from one address, and every request comes from the proxy pod: the tests get HTTP 429. carbonio-k3d exempts the pod network (`zimbraHttpThrottleSafeIPs`).
- The mailbox allows 10 concurrent requests per account and suspends the rest for a second. All workers use the `zextras` admin, and a suspended console request then fails the mailbox's CSRF check with "no valid authtoken present", so the console jumps to the login page and the test fails. carbonio-k3d turns the limit off (`servlet_max_concurrent_http_requests_per_account` = 0 in the mailbox localconfig).

### One run

The white-label tests change the theme shared by the whole server and the test domain (dark mode, logos, backgrounds, browser tab title, copyright). They no longer need a second pass with one worker: the `white-label` lock (below) runs them one at a time while the other tests keep running, and each resets the theme and the test user's dark mode (`carbonioPrefDarkMode`) before and after itself.

Each run also runs a step of its own: before the first test, the `setup` project ensures the test domain and accounts exist and deletes the test domains earlier runs left (a run stopped before its `afterEach` hooks keeps the domain it created). It runs whatever `--grep` you pass, so the listed totals are the tests plus 1. Only the domains the tests create, named `<prefix>test-domain.com`, are deleted (`setupEnvironment.ts`), and a domain that cannot be deleted fails the setup; the server's own domains, and its default domain whatever its name, are kept. Deleting the default domain (`carbonio.localhost` on k3d) would make the mailbox health check fail, and Kubernetes would restart the mailbox every few minutes. The tests that create domains, ATC02-04-06, ATC02-04-15 and ATC02-06-07, delete them at the end.

The tests may run on a server that holds other data, e.g. one filled by a seeder: more domains, classes of service, a default COS with pool servers. A test does not assume the server is empty: it creates what it checks, or filters to it, and deletes only what it created. The test COSes are named with `autotest`; the COS tests delete each one after the test, and those an interrupted run left before and after the files, never another COS.

### Parallel tests, groups and locks

`fullyParallel` is on: every test is its own unit, so the tests of one file spread over all the workers. Tests that share state on the server are kept apart in two ways:

- **Files that run in order** in one worker, with `test.describe.configure({mode: 'default'})`: `COSComponent` and `COSListTests` (their `afterAll` deletes the test COSes an interrupted run left, so it must run once), `Privacy` and `MTAComponentFirst`.
- **Locks**: tests with the same lock never run at the same time, even in different files, while all other tests keep running.

| Lock                       | Tests                                                                                                               | Shared state                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `white-label`              | the `White-label theme` groups in `DomainsGlobalTests` and `DomainsDetailsTests`                                    | the global and domain theme                                                         |
| `privacy-toggles`          | `Privacy`                                                                                                           | three server-wide privacy settings                                                  |
| `spam-prefix`              | `MTAComponentFirst`                                                                                                 | the spam subject prefix                                                             |
| `delegate-users`           | `Mailbox Delegation tests` in `DomainsTests`, `AccountDelegatesTests`, ATC02-06-08 in `DomainsDelegatedAdminsTests` | accounts test198, test199 and test197                                               |
| `domain-quota`             | `Domain Storage Quota tests` in `DomainsTests`, ATC02-02-10 in `DomainsDetailsTests`                                | the quota of the test domain                                                        |
| `custom-cos`               | `COSComponent` and `COSListTests`                                                                                   | the test COSes, which both files delete                                             |
| `default-cos-save-to-sent` | ATC05-02-24 in `COSComponent` and ATC02-04-07 in `DomainsTests`                                                     | Save to sent in the default COS                                                     |
| `domain-delegation`        | ATC02-06-02 and ATC02-06-07 in `DomainsDelegatedAdminsTests`                                                        | none: two delegation initialisations at once get each other's reply from the server |

A new test that changes something other tests read needs a lock named after that state, or a place in one of the groups above. A test that fails only in a full run, and passes alone, usually lacks one.

Tags: `@smoke` on nine tests for a quick check, `@shallow` on the render-only checks.

## Accounts

`TestData/PlaywrightProjectsData.json` holds the domain, the admin account, the test accounts and their passwords. A few more accounts are listed in `TestsLogic/specialUsers.ts`. Before the browser projects start, the `setup` project (`TestsLogic/setupEnvironment.ts`) checks the server over admin SOAP and initializes anything missing: the test domain, its `localhost` virtual host (on local runs), the `postmaster@<domain>` notification recipient, the system quarantine account, the backup module service, the admin account and the test accounts. On a fresh k3d cluster (`make up`) it bootstraps with `zextras@carbonio.localhost` (or `BOOTSTRAP_ADMIN` if set) — no separate provisioning script is needed. On an already-provisioned server it performs only five parallel read queries (~120 ms).

## Structure

A test calls the functions of the screen it drives directly: there are no page objects, managers or base test classes.

```ts
const test = base.extend({
  // Opens the Legal Hold tab before each test of this file.
  adminPage: async ({ adminPage }, use) => {
    await openAdminTab(adminPage, 'legalHold');
    await use(adminPage);
  },
});

test('ATC13-01-01. Check Legal Hold tab to be opened', async ({ adminPage }) => {
  await expect(legalHold(adminPage).title, 'Title Legal Hold should be visible').toBeVisible();
});
```

- `TestsLogic/fixtures.ts` — the fixtures a test can ask for: `server` (addresses and mail domain; `adminUrl` is the admin server, for SOAP and the files it hosts, `adminUiUrl` where the browser opens the console), `admin`, `accounts` (`user`, `second`, `third`), `adminPage` (the admin console, logged in), `userPage` and `secondUserPage` (the end-user app, logged in as `accounts.user` and `accounts.second`). Every page closes its browser context after the test. A file that needs other accounts or an already opened tab extends `test` with `base.extend`, as above.
- `TestsLogic/sessions.ts` — in-memory login state (`adminToken`, `userTokens`, `adminStorageState`, `userStorageState`, `signInAs`); nothing is written to disk.
- `TestsLogic/uniquePrefix.ts`, `testAccounts.ts`, `setupEnvironment.ts`, `devServer.ts`, `uiHelpers/` — plain helpers.
- `ApplicationLogic/Admin/AdminUILogic/` — 74 screens, plus the `labeledValue` locator helper. Each is a function of `page` that returns its locators and actions under flat camelCase names: `domainsSideMenu(adminPage).selectDomain(server.domain)`, `legalHold(adminPage).title`. `domainsSettings` also takes the domain.
- `ApplicationLogic/Admin/AdminApiLogic/` — SOAP calls of the admin console, functions of `page` (`accountApi(adminPage, server.domain).getAccountId(login)`). Their URLs are relative to the admin console.
- `ApplicationLogic/Admin/adminActions.ts` — helpers shared by admin screens and specs: `openAdminTab`, `clickAndAwaitNotification`, `waitForNotificationHidden`, `escapeRegExp`, `adminNotifications`.
- `ApplicationLogic/Application/` — the same for the end-user app: the screens (`ApplicationUILogic/`) and SOAP calls (`ApplicationAPILogic/`) of the checks the admin tests make there.
- A helper that several specs need and that drives one screen lives next to that screen: `createDomain`, `setDomainTheme`, `setGlobalTheme` in `Components/Domains/`. The end-user login page is opened with the `openEndUserLogin` fixture (`TestsLogic/fixtures.ts`), which closes what it opened.

A screen has only the members a spec or another member uses. `pnpm --filter @zextras/admin-ui-e2e type-check` checks the whole package with `strict` and `noUnusedLocals`.

### Assertions that can fail

A test must be able to fail when the behaviour in its title breaks:

- A switch, radio or select is checked for its value (`toBeChecked()`, `toHaveText()`), not for being visible.
- A "not visible" check comes after a positive check that the screen it looks at has rendered (the panel's title). When the element would be added asynchronously after that render, the test first checks the response the app decides it from (the admin's effective rights, the user's dark mode setting), not a fixed wait.
- A saved setting is checked after a reload, or over SOAP, not in the form that was just edited.
- A read-only field (`LabeledValue`) is read through `labeledValue(page, label)` (`Components/LabeledValue.ts`), which returns the value, not the wrapper that also holds the label.

### Waiting

Nothing waits a fixed time, and a wait costs only what the app makes it cost:

- A check that a known issue keeps from passing (`test.fail`, `knownIssues.ts`) waits `KnownIssueTimeout` for what the bug hides, and only after an element the bug does not hide has shown that its screen has rendered: it must still pass the day the bug is fixed, and until then it only costs time. What arrives with a later request waits `KnownIssueLateTimeout` (5 s).
- A wait longer than the 20 s expect timeout uses a named constant of `TestsLogic/timeouts.ts` that gives its reason (`EndUserAppLoadTimeout`, `MailDeliveryTimeout`, `BackupServiceStartTimeout`); tests keep the 200 s test timeout.
- A setting changed over SOAP is not seen by a console page that is already open: the White-label forms keep the theme they loaded with the page, so reload before the form is read (the Privacy tests reload for the same reason).
- A sent mail is awaited on its `SendMsgRequest` response (`newMail(page).send()`). The app holds the message about 3 s first, and the copy in Sent lands moments after the response, so a test that expects the copy waits for it over SOAP before it opens the folder.

### Selectors

Every admin console screen and spec uses user-facing locators, enforced by `pnpm lint:e2e`:

1. `getByRole(role, {name, exact: true})`, scoped to the nearest named container: `getByRole('dialog', {name})`, `getByRole('tablist')`, `getByRole('group', {name})`, `getByRole('row').filter({hasText})`, `getByRole('region', {name})`, `getByRole('banner')`, `getByRole('main')`.
2. `getByLabel(label, {exact: true})` for form fields (instead of `[name="…"]`).
3. `getByText(text, {exact: true})` or `getByPlaceholder` for text without an interactive role.
4. `getByTestId('icon: X')` only in end-user app screens, for icon-only buttons with no `aria-label`.
5. Never `page.locator`, `nth`, `first`, `last`, or `>>`; narrow the scope or `.filter({has: …})` instead. If an admin console control cannot be targeted unambiguously without them, add accessible markup to the console rather than working around it in a test.
6. Take every role and name from the accessibility tree (`ariaSnapshot()` or browser DevTools), not from what is drawn on screen or from the `t()` default in the source: required fields include the trailing `*`, labels shown in capitals may be capitals only through CSS, and the console loads translations that differ from the source defaults (it says "Thread numbers for items", "GAL Folder Name", even "Definition Update Frenquency").
7. Delete any screen member that no spec uses.
8. A string name or text is always `exact: true`. A name that changes with the screen's state is an anchored RegExp of its alternatives (`/^(RE-)?INIT DOMAIN$/`); data inside a RegExp goes through `escapeRegExp` (`adminActions.ts`).
9. Never `.filter({visible: …})` (find by role, which skips hidden elements, or assert with `toMatchAriaSnapshot`), never `page.mouse` (use the element or the keyboard), never `getByRole('img' | 'strong' | 'generic' | 'presentation' | 'none')` (give the element a real role in the console).

**Accepted as they are:** reading COS list columns by header name (`COSList.getColumnCellsTexts`), the dark-mode check on `data-darkreader-scheme` (dark mode has no accessible state), the admin colour-scheme checks in `DarkMode.spec.ts` (computed `color-scheme` and header background: the console's own dark mode is only visible as style), the two `toHaveCSS('background-image')` checks (a background is only visible as style), the unnamed `getByRole('listbox')` (one dropdown is open at a time), the account dialog found through its tab list (`accountDialog`), the recipient chip of Domains settings and the account chips of the Delegates tab found by their text (chips have no role), the rights of the Delegates tab's simplified view found by their text in the `Rights to add` group (their checkboxes have no role), and the comboboxes whose name changes once a value is picked.

**End-user screens exception:** `ApplicationLogic/Application/ApplicationUILogic/**` drives the end-user web app (whose markup lives in separate repositories), so it is excluded from the locator lint rules in `eslint.config.mjs`. Where the end-user accessibility tree exposes a role and name, use it; every raw, positional, or `getByTestId` locator that remains carries a comment above it (`// No accessible name in <shell|mails>: <what is missing>`).

## What the package does not have

- No `test`, `lint` or `build` script. `pnpm test` runs the `test` script of every package, and it must not start all tests that need a server. The only lint is `pnpm lint:e2e` (`eslint.config.mjs`), which enforces eslint-plugin-playwright's `flat/recommended` set (with `expect-expect` knowing the asserting helpers `check*`, `expect*`, `*AndExpect*`, `*AndVerify*`, `*AndAwait*`), `playwright/no-wait-for-timeout` and the typed `@typescript-eslint/no-floating-promises` across `TestsLogic/` and `ApplicationLogic/`, and — outside `ApplicationLogic/Application/ApplicationUILogic/**` — `playwright/no-raw-locators`, `playwright/no-nth-methods`, `playwright/prefer-native-locators`, and `playwright/no-restricted-locators` (forbidding `getByTestId` and dynamic `locator()` calls), and `no-restricted-syntax` for selector rules 8–9 (a string name or text without `exact`, `.filter({visible})`, `page.mouse`, markup roles); it is called `lint:e2e` so that `pnpm lint` and `pnpm type-lint` keep skipping this package. `pnpm type-check` at the root includes this package (`packages/e2e/tsconfig.json`).
- `@playwright/test` is pinned to 1.66.0, the version `playwright` has in `pnpm-lock.yaml`. Keep the two equal when dependencies are upgraded, so that one Chromium serves both the unit tests in the browser and these tests.
