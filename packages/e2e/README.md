# Admin console end-to-end tests

Playwright tests of the admin console against a real Carbonio server. The suite has 24 spec files with 307 tests, and every test runs in three browser projects (Chromium, Firefox, WebKit). Nothing is mocked, so the tests need a server that knows the test accounts: a k3d cluster or a QA server.

## Run

From the repository root:

```bash
pnpm install
pnpm --filter @zextras/admin-ui-e2e e2e:browsers
STAGING=https://localhost/ DOMAIN=demo.zextras.io pnpm --filter @zextras/admin-ui-e2e e2e --project=chromium
```

Always run the suite through `pnpm --filter`, or from this folder with `npx playwright test`. It reads and writes `TestData/StorageStates/` and runs the scripts in `scripts/` relative to the working directory, so running it from the repository root in another way puts those files in the wrong place.

- `STAGING` is the address of the web app. The admin console is the same address on port 6071.
- `DOMAIN` is the mail domain of the test accounts.
- On k3d, add `NODE_EXTRA_CA_CERTS=<carbonio-podman-k3s>/certs/zextras-dev-ca.crt`, because the server certificate is signed by the team CA.
- With `CI=true` the tests run without a window, with six workers and one retry. The tests of one file share the workers too (see "Parallel tests, groups and locks"). Without it they open browser windows and do not retry.
- Traces of failed tests go to `test-results/`, Allure results to `allure-results/`.

### One run

All the tests run in one command:

```bash
STAGING=https://localhost/ DOMAIN=demo.zextras.io pnpm --filter @zextras/admin-ui-e2e e2e --project=chromium
```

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

A new test that changes something other tests read needs a lock named after that state, or a place in one of the groups above. A test that fails only in a full run, and passes alone, usually lacks one.

Tags: `@AdminTests` on every test, `@smoke` on nine tests for a quick check.

## Accounts

`TestData/PlaywrightProjectsData.json` holds the domain, the admin account, the test accounts and their passwords. A few more accounts are listed in `TestsLogic/specialUsers.ts`. The server must know them all. On k3d, `QA_DIR=<this folder> scripts/prepare_qa.sh` in the carbonio-podman-k3s repository creates the missing ones.

## Where the suite comes from

This is a copy of the admin console suite of the QA repository (`qa-automation-testing`), branch `perf-improvements`, commit `cfb8ba21`. The QA repository keeps its own copy: until one of the two is chosen, a new test or a fix has to be written in both. The older history of the tests is in the QA repository: `git log cfb8ba21 -- TestsLogic/AdminUITests ApplicationLogic/Admin`.

The layout is the one of the root of the QA repository, so that the paths between the files stay the same. Only `PageManager.ts` and `APIManager.ts` differ: they keep only the names that the admin tests use.

## What the package does not have

- No `test`, `lint`, `type-check` or `build` script. `pnpm test` runs the `test` script of every package, and it must not start 307 tests that need a server. The only lint is `pnpm lint:e2e`, which forbids fixed waits (`waitForTimeout`); it is called `lint:e2e` so that `pnpm lint` and `pnpm type-lint` keep skipping this package.
- `@playwright/test` is pinned to 1.65.2, the version `playwright` has in `pnpm-lock.yaml`. Keep the two equal when dependencies are upgraded, so that one Chromium serves both the unit tests in the browser and these tests. Some files import `playwright` or `playwright/test` directly; the package does not declare them, they resolve to the `playwright` of the repository root.
