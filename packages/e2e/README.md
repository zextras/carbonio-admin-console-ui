# Admin console end-to-end tests

Playwright tests of the admin console against a real Carbonio server. The suite has 24 spec files with 307 tests, and every test runs in three browser projects (Chromium, Firefox, WebKit). Nothing is mocked, so the tests need a server that knows the test accounts: a k3d cluster or a QA server.

## Run

Start the local k3d of the `carbonio-k3d` repository, then from the repository root:

```bash
pnpm install
pnpm --filter @zextras/admin-ui-e2e e2e:browsers
pnpm e2e
```

`pnpm e2e` runs every test in Chromium, against the local k3d, without browser windows. The arguments after it go to Playwright: a file, `--grep=@smoke`, `--max-failures=1` to stop at the first failure, `--headed` to watch the browsers, `--ui`, `--workers=N`, `--retries=1`. Other browsers: `pnpm --filter @zextras/admin-ui-e2e e2e --project=firefox`.

Always run the suite through `pnpm e2e` or `pnpm --filter`, or from this folder with `npx playwright test`. It reads and writes `TestData/StorageStates/` and runs the scripts in `scripts/` relative to the working directory, so running it from the repository root in another way puts those files in the wrong place.

The defaults are in `playwright.config.ts`; each can be set in the environment instead:

- `STAGING`, the address of the web app: `https://localhost/`. The admin console is the same address on port 6071.
- `DOMAIN`, the mail domain of the test accounts: `demo.zextras.io`.
- The k3d server certificate is signed by the team CA, so on `localhost` the suite passes `<carbonio-k3d>/certs/zextras-dev-ca.crt` to Node. It looks for the `carbonio-k3d` checkout in `CARBONIO_K3D_DIR`, then next to this repository; if neither has the certificate the run stops and says where it looked. `NODE_EXTRA_CA_CERTS` set by hand wins.
- Workers: half of the machine's cores, at most 17. Each worker logs in with four test accounts of its own (`TestsLogic/testAccounts.ts`), and the accounts in `TestData/PlaywrightProjectsData.json` that no test uses by name are enough for 17. More workers fail with a message.
- No retries: a failure shows at once.
- Traces of failed tests go to `test-results/`, Allure results to `allure-results/`.

Many workers also need two mailbox limits lifted, which carbonio-k3d does; a k3d created before those changes gets them with `make upgrade` (with `ADMIN_CONSOLE_UI_DIR` set if it serves a local console build, or the upgrade switches it back to the registry one):

- The DoS filter allows 100 requests a second from one address, and every request comes from the proxy pod: the tests get HTTP 429. carbonio-k3d exempts the pod network (`zimbraHttpThrottleSafeIPs`).
- The mailbox allows 10 concurrent requests per account and suspends the rest for a second. All workers use the `zextras` admin, and a suspended console request then fails the mailbox's CSRF check with "no valid authtoken present", so the console jumps to the login page and the test fails. carbonio-k3d turns the limit off (`servlet_max_concurrent_http_requests_per_account` = 0 in the mailbox localconfig).

### One run

The white-label tests change the theme shared by the whole server and the test domain (dark mode, logos, backgrounds, browser tab title, copyright). They no longer need a second pass with one worker: the `white-label` lock (below) runs them one at a time while the other tests keep running, and each resets the theme before and after itself.

Each run also runs two steps of its own: the `setup` project deletes the domains left by earlier runs before the first test, and the `cleanup` project deletes the ones the run left after the last test. They run whatever `--grep` you pass, so the listed totals are the tests plus 2. Only the domains the tests create, named `<prefix>test-domain.com`, are deleted (`scripts/cleanup-domains.js`); the server's own domains, and its default domain whatever its name, are kept. Deleting the default domain (`carbonio.localhost` on k3d) would make the mailbox health check fail, and Kubernetes would restart the mailbox every few minutes. The only test that creates a domain, ATC02-06-07, deletes it at the end.

### Parallel tests, groups and locks

`fullyParallel` is on: every test is its own unit, so the tests of one file spread over all the workers. Tests that share state on the server are kept apart in two ways:

- **Files that run in order** in one worker, with `test.describe.configure({mode: 'default'})`: `COSComponent` and `COSListTests` (their `afterAll` deletes every custom COS, so it must run once), `DomainsUserAccountSettingsTests`, `Privacy` and `MTAComponentFirst`.
- **Locks**: tests with the same lock never run at the same time, even in different files, while all other tests keep running.

| Lock | Tests | Shared state |
|---|---|---|
| `white-label` | the `White-label theme` groups in `DomainsGlobalTests` and `DomainsDetailsTests` | the global and domain theme |
| `account-settings-users` | `DomainsUserAccountSettingsTests` | accounts test157 to test159 |
| `privacy-toggles` | `Privacy` | three server-wide privacy settings |
| `spam-prefix` | `MTAComponentFirst` | the spam subject prefix |
| `delegate-users` | `Mailbox Delegation tests` in `DomainsTests` | accounts test198 and test199 |
| `domain-quota` | `Domain Storage Quota tests` in `DomainsTests` | the quota of the test domain |
| `custom-cos` | `COSComponent` and `COSListTests` | the custom COSes, which both files delete |
| `default-cos-save-to-sent` | ATC05-02-24 in `COSComponent` and ATC02-04-07 in `DomainsTests` | Save to sent in the default COS |
| `domain-delegation` | ATC02-06-02 and ATC02-06-07 in `DomainsDelegatedAdminsTests` | none: two delegation initialisations at once get each other's reply from the server |

A new test that changes something other tests read needs a lock named after that state, or a place in one of the groups above. A test that fails only in a full run, and passes alone, usually lacks one.

Tags: `@AdminTests` on every test, `@smoke` on nine tests for a quick check.

## Accounts

`TestData/PlaywrightProjectsData.json` holds the domain, the admin account, the test accounts and their passwords. A few more accounts are listed in `TestsLogic/specialUsers.ts`. The server must know them all. On k3d, `QA_DIR=<this folder> scripts/prepare_qa.sh` in the carbonio-k3d repository creates the missing ones.

## What the package does not have

- No `test`, `lint`, `type-check` or `build` script. `pnpm test` runs the `test` script of every package, and it must not start 307 tests that need a server. The only lint is `pnpm lint:e2e`, which forbids fixed waits (`waitForTimeout`); it is called `lint:e2e` so that `pnpm lint` and `pnpm type-lint` keep skipping this package.
- `@playwright/test` is pinned to 1.65.2, the version `playwright` has in `pnpm-lock.yaml`. Keep the two equal when dependencies are upgraded, so that one Chromium serves both the unit tests in the browser and these tests. Some files import `playwright` or `playwright/test` directly; the package does not declare them, they resolve to the `playwright` of the repository root.
