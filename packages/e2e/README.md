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
- With `CI=true` the tests run without a window, with six workers and one retry. Without it they open browser windows and do not retry.
- Traces of failed tests go to `test-results/`, Allure results to `allure-results/`.

### Two passes

Fifteen tests are tagged `@serial`. They change settings shared by the whole domain (dark mode, logos, backgrounds, browser tab title, copyright), so run them after all the others, with one worker:

```bash
STAGING=https://localhost/ DOMAIN=demo.zextras.io pnpm --filter @zextras/admin-ui-e2e e2e --project=chromium --grep-invert='@serial' --output test-results/parallel
STAGING=https://localhost/ DOMAIN=demo.zextras.io pnpm --filter @zextras/admin-ui-e2e e2e --project=chromium --grep='@serial' --workers=1 --output test-results/serial
```

Each pass also runs two steps of its own: the `setup` project deletes the domains left by earlier runs before the first test, and the `cleanup` project deletes the ones the pass left after the last test. They run whatever `--grep` you pass, so the listed totals are the tests plus 2. Except for `demo.zextras.io`, every domain on the server is deleted (`scripts/cleanup-domains.js`). The only test that creates a domain, ATC02-06-07, deletes it at the end.

Tags: `@AdminTests` on every test, `@smoke` on nine tests for a quick check, `@serial` on the fifteen above.

## Accounts

`TestData/PlaywrightProjectsData.json` holds the domain, the admin account, the test accounts and their passwords. A few more accounts are listed in `TestsLogic/specialUsers.ts`. The server must know them all. On k3d, `QA_DIR=<this folder> scripts/prepare_qa.sh` in the carbonio-podman-k3s repository creates the missing ones.

## Where the suite comes from

This is a copy of the admin console suite of the QA repository (`qa-automation-testing`), branch `perf-improvements`, commit `cfb8ba21`. The QA repository keeps its own copy: until one of the two is chosen, a new test or a fix has to be written in both. The older history of the tests is in the QA repository: `git log cfb8ba21 -- TestsLogic/AdminUITests ApplicationLogic/Admin`.

The layout is the one of the root of the QA repository, so that the paths between the files stay the same. Only `PageManager.ts` and `APIManager.ts` differ: they keep only the names that the admin tests use.

## What the package does not have

- No `test`, `lint`, `type-check` or `build` script. `pnpm test` runs the `test` script of every package, and it must not start 307 tests that need a server. The only lint is `pnpm lint:e2e`, which forbids fixed waits (`waitForTimeout`); it is called `lint:e2e` so that `pnpm lint` and `pnpm type-lint` keep skipping this package.
- `@playwright/test` is pinned to 1.65.2, the version `playwright` has in `pnpm-lock.yaml`. Keep the two equal when dependencies are upgraded, so that one Chromium serves both the unit tests in the browser and these tests. Some files import `playwright` or `playwright/test` directly; the package does not declare them, they resolve to the `playwright` of the repository root.
