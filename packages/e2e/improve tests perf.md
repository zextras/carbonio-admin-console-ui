# Admin console E2E tests: conclusions (December 2026)

Conclusions from an analysis of the admin tests in this repo
(`TestsLogic/AdminUITests`, `ApplicationLogic/Admin`) compared with the tests in
`carbonio-admin-console-ui`. Related: `ADMIN_UI_TEST_FINDINGS.md` (locator fixes
and run results).

## 1. What the admin suite contains today

308 admin tests in 25 spec files. Classified by what each test's code does
(by source pattern, so approximate):

| Kind                                                | Tests |
| --------------------------------------------------- | ----- |
| Static, only "is visible" assertions                | 51    |
| Clicks or fills, then only "is visible" assertions  | 190   |
| Interacts and asserts text, value, count or state   | 52    |
| Interacts and reads the result back through the API | 4     |
| Static, other checks (3 are SOAP-only, no UI)       | 11    |

- 241 tests (78%) assert nothing but visibility; 56 check anything more.
- 9 tests are tagged `@smoke`: 7 static, 2 that click a tab. They cover Header,
  Dashboard, Domains and Storage only.
- 0 admin tests are tagged `@criticalPath`.
- 24 `test.fail` and 9 `test.fixme` markers; reasons are collected in
  `TestsLogic/AdminUITests/knownIssues.ts`.

## 2. Test tiers

Tagging alone does not disable shallow tests: the nightly Jenkins run passes no
`SUITE`, so all tests run whatever their tag.

- **`@smoke`: does the build work at all?** One read-only test per module,
  covering every module, a few minutes, safe in parallel. The visibility checks
  are folded in here instead of being spread over dozens of tests.
- **`@criticalPath`: the tests we care about.** About 30–40 journeys that change
  something and check the result, through the UI and through SOAP. The 56
  stronger tests are the candidates. Kept apart from smoke because they create
  and delete data, are slower and some are `@serial`.
- **Every remaining visibility test is decided once:**
  - _keep_ as nightly regression when the action causes a real server round
    trip;
  - _fold_ into the module's smoke test;
  - _delete_ when it only checks static rendering (the admin console's own
    browser tests already cover that) or tests a removed feature (ATC06-01-03,
    04, 11).
- **Disabling:** `test.fixme` with a reason from `knownIssues.ts` for a
  temporary cause; deletion for a permanent one.

## 4. CE and Advanced editions

Structure:

- **One Playwright project per installed edition**, running the same tests.
  A local CE is available through the chart value `edition: ce` in
  `carbonio-podman-k3s`.
- **Advanced-only tests skip themselves on CE** with a reason, tagged
  `@edition:advanced`. Avoid a bare `@advanced` tag: "Advanced" is also a page
  name in Backup, MTA and COS.
- **A few CE tests check that Advanced-only sections are absent.** That is the
  real CE risk.
- **A setup step reads the environment once** (edition, licence, flags), checks
  it matches the project, and lets tests skip where they do not apply. This
  replaces most environment-related `fixme` markers.
- **Smoke, critical path and edition tests run on both editions**; the full
  regression runs on Advanced only.
- The COS edition is a data parameter inside the COS tests, not a suite.

## 5. The foundation

What is wrong is concentrated in about 10 files (`BaseTest.ts`,
`cleanupHelpers.ts`, `specialUsers.ts`, `scripts/cleanup-*.js`,
`playwright.config.ts`, the Jenkinsfile):

- **Shared variables instead of arguments.** Users, URLs and the domain are
  stored in `BaseTest.*` variables that live for the whole worker process.
  Admin specs reference `BaseTest.*` 213 times, 125 of them shared state; page
  objects and API clients read them in 11 places. Consequences:
  - hidden dependencies: only the end-user `page` fixture sets
    `BaseTest.userForLogin`, yet admin specs read it 49 times;
  - values carry over from one spec file to the next in the same worker, so a
    test can behave differently alone and in a full run;
  - six spec files re-define `page` only to change the accounts;
  - the variables have no types.
- **Isolation by wiping.** 21 of 25 admin specs run `runCleanupDomains()` before
  and after every test. Fixed accounts and the domain are hard-coded (13 and 17
  places).
- **No model of the environment.** Tests assume one licence and one set of
  defaults. `@serial` is handled by running the suite twice from Jenkins and
  `qa.sh`.

Worth keeping: Playwright Test, login through the API, the role-based locators,
the 43 SOAP helpers, nightly CI with Allure and traces, `make qa`, and the ATC
test IDs.

## 6. Rebuild in place, not a rewrite

- The other ~350 files hold the expensive knowledge (locators, SOAP calls,
  scenarios); a rewrite would recreate them almost unchanged.
- Unmerged branches already change the same foundation:
  `feature/per-test-users`, `feat/global-setup-accounts`,
  `feature/cleanup-test-domains-only`, `fix/cleanup-domains-admin-auth`; and
  `fix/admin-ui-new-input-selectors` touches the admin page objects. A rewrite
  started now would collide with all of them. Align with their authors first.
- Build the new foundation next to the old one and move the admin tests over
  one module at a time, smallest first (Notifications, Operations, LegalHold),
  applying the keep, fold or delete triage as each module moves. The end-user
  tests can follow on the same foundation.

Target layout:

```
playwright.config.ts     projects: edition × tier × browser, plus setup and serial projects
fixtures/                admin session, API client, environment capabilities, test data
pages/admin/<module>/    page helpers, one module per folder
api/                     SOAP/REST clients
tests/admin/
  smoke/                 each module opens; both editions
  <module>/              shared tests
  editions/              advanced-only.spec.ts, ce-only.spec.ts
```

## 7. Functional foundation

- **No shared variables.** A test declares what it needs (account, domain, API
  client, edition) in its argument list and receives it. Playwright calls these
  arguments fixtures; each is built by a plain function, created per test and
  cleaned up after it. One file that needs special accounts sets an option for
  that file only (`test.use({ userLogin: … })`) instead of writing a global.
- **Plain functions instead of classes.** The 89 admin page-object and API
  classes use almost no object-oriented features (one level of parent, no
  overriding logic, no `super` calls), so each becomes a function that takes
  `page` and returns its locators and actions. Locators and SOAP calls are
  copied unchanged: a translation, not a rewrite.
- **Admin code stops depending on `BasePage`**, which is shared with the
  end-user tests.
- **Types everywhere**: accounts, environment and options are typed, so mistakes
  surface at compile time.
- Page helpers are converted module by module when the module moves, not in a
  separate pass. The style for new code is agreed with the QA team first.

The functional style fixes shared state. It does not by itself fix shallow
tests, the cleanup strategy, `test.fail` debt, editions or the missing pipeline
link; those are the test-design decisions in sections 1–4.

## 8. Running all admin tests in parallel

Today the admin suite runs in two passes: everything except `@serial`, then the
15 `@serial` tests one at a time with a single worker (Jenkinsfile, and
`scripts/qa.sh` in carbonio-podman-k3s). The second pass is not the main cost.
The main cost is the unit of parallelism: Playwright runs a whole file as one
unit, so the tests of a file share one worker, 25 files share 6 workers and one
slow file holds everything up. On 5 December `Backup.spec.ts` ran for 24 minutes
of a 25-minute pass.

The 15 `@serial` admin tests are all white-label settings (8 on the domain, 7
global) in `DomainsDetailsTests.spec.ts` and `DomainsGlobalTests.spec.ts`. Three
calendar tests carry the tag too.

Minutes for the whole admin run, from two local runs against k3d (Chromium,
6 workers). The first row is measured; the other rows are simulated from the
recorded test durations. The simulation gives 27.0 and 22.2 for today's layout.

| Scenario                               | 5 Dec (25 tests failed) | 7 Dec (50 tests failed) |
| -------------------------------------- | ----------------------- | ----------------------- |
| Today: parallel pass, then serial pass | 27.3                    | 22.6                    |
| One pass, whole file still the unit    | 24.6                    | 13.3                    |
| One pass, every test its own unit      | 9.2                     | 11.1                    |
| Every test its own unit, 9 workers     | 6.3                     | 7.7                     |
| Every test its own unit, 12 workers    | 4.9                     | 5.8                     |

Where the time goes in those runs (54 and 66 minutes of test time):

- Passing tests: 22.4 minutes in both runs.
- Failing tests: 31.8 and 43.6 minutes; retries are half of that.
- Steps before and after each test: 12.4 and 18.2 minutes, about a quarter.

Six improvements, largest gain first. They are notes for a discussion, not an
implementation plan.

**1. Every test its own unit.** Switch on `fullyParallel` for the admin tests
(`playwright.config.ts` has it off).

- Tests that depend on each other keep a run-in-order group inside their file:
  - `COSComponent.spec.ts` and `COSListTests.spec.ts`: both delete all custom
    COSes in `afterAll`;
  - `DomainsUserAccountSettingsTests.spec.ts`: 14 tests switch the same
    features on and off for the same three accounts;
  - `Privacy.spec.ts`: enable and disable tests on the same three global
    switches.
- Still to check for the same reason: Backup, MTA and the COS settings tests.
- A quick scan found no test that hands a value to the next test.
- To check before implementing: Playwright's "serial" mode skips the rest of
  the group after one failure, so the setting that keeps a group in order
  without skipping has to be found.
- Smaller first step: give only the tests that open a page and look their own
  unit, and keep one ordered group per file for the rest. Roughly 11–13 minutes
  in the simulation.

**2. The 15 white-label tests join the single pass.** This removes the second
pass for admin.

- Why they are serial: they change the title, logo, background and dark mode
  that the end-user app and login page show, and each one wipes those settings
  before and after itself.
- The 8 domain tests can run on a second, dedicated domain with its own
  account, so the shared domain is never touched. The domain and account must
  exist on every test server and on k3d. The login page takes the domain from
  the address (`/?domain=<name>`; read in `carbonio-login-ui`, not yet tried on
  a server).
- No more wiping: read the value, change it, check it, restore that one value.
  Two white-label tests then cannot disturb each other.
- The 7 global tests change a server-wide setting, which cannot be isolated.
  Proposal: check the stored value through SOAP and keep one rendering check on
  the end-user app. This is a small loss of end-to-end coverage and has to be
  agreed.
- Two tests in the same files already change global white-label values in the
  parallel pass without the tag: ATC02-03-06 and AT02-03-11.
- After this, the second pass remains in the Jenkinsfile and in `qa.sh` only
  for the 3 calendar tests.

**3. More workers.** This pays off only after 1: with whole files, 9 or 12
workers change nothing on 5 December (24.6 minutes at any number of workers).

- The account assignment in `TestsLogic/BaseTest.ts` allows 9 workers at most:
  each worker takes 4 accounts at fixed offsets in a block of 20. 81 accounts
  exist, so the assignment can be changed.
- `feature/per-test-users` changes the same code; align with its author.
- The capacity of the Jenkins agent and of the test server is unknown: try 9,
  then 12, and compare.

**4. Cheaper setup.**

- Every test starts the cleanup script twice, logs in through the API, resets
  settings and navigates. For two typical passing tests, setup and teardown
  took 2.8 seconds and the checks 0.4 and 0.9 seconds.
- Example of unneeded setup: `DomainsGlobalTests.spec.ts` reloads the end-user
  app before all 27 tests, although only the theme tests need it.
- The cleanup script (`scripts/cleanup-domains.js`) cleans nothing today
  because of its login error (`ADMIN_UI_TEST_FINDINGS.md`, section 8) and costs
  0.05 seconds per call. Once the login is fixed it waits 2 seconds per call:
  about 600 calls per run, 20 minutes.
- `fix/cleanup-domains-admin-auth` and `feature/cleanup-test-domains-only`
  fix that login. Before they are merged, decide that the cleanup runs once per
  run or deletes only what a test created; otherwise the fix makes the suite
  slower and adds races between workers.
- `EnvCleanup.spec.ts` runs the cleanup as an ordinary test inside the
  parallel pass; with a working cleanup it would delete what other tests are
  using at that moment.

**5. Fewer failing minutes.** Failing tests take more time than all the
passing ones together.

- Start with the 33 tests that wait 30 seconds each for the notification that
  moved (`ADMIN_UI_TEST_FINDINGS.md`, section 6). On 7 December the 12 failing
  white-label tests alone cost 11 minutes in the second pass.
- Then the other known causes in sections 4, 6 and 9 of that file.
- Each failed check waits 20 seconds before it fails (`expect.timeout` in
  `playwright.config.ts`). The slowest passing check in the December runs took
  3.4 seconds, so the limit could be halved. To agree, because a shorter limit
  leaves a slow server less room; the numbers come from k3d.

**6. Fixed waits become Playwright waits.** The repo has 54 fixed waits in 28
files (51 `waitForTimeout`, 3 `setTimeout`); three more hits are only time
limits. Five of the waits are in the admin suite.

- Cost in admin, from the 9 December run on k3d (24 minutes of passing tests):
  2.5 minutes of fixed sleeps (10%) in 284 calls. 2.2 minutes of that come from
  one line: 500 ms in `OpenMenuTab` (`AdminSideMenu.ts`), before almost every
  test.
- In the same family: `WaitForNotificationHiding` (`BaseAdminPage.ts`) waits
  for the message to disappear, 3.3 to 5.4 seconds each: 4 minutes in that run
  (17%). Waiting for the server answer to the Save click
  (`page.waitForResponse`) is expected to take a fraction of a second.
- The five admin waits and what replaces them:
  - `AdminSideMenu.ts:34` (500 ms): nothing. `click` and `fill` already wait
    for the element, and each test checks the page after it opens.
  - `COSList.ts:28` (2 seconds after a search): `await expect(table).toHaveText(...)`.
  - `DomainsRestoreAccountList.ts:28` (1 second): nothing.
  - `DeleteAdminAPI.ts:106` (2 seconds so that accounts are deleted):
    `expect.poll` on the account list until it is empty.
  - `scripts/cleanup-domains.js:162` (2 seconds): the same; see 4 for the
    cleanup itself.
- The other 49 waits are in the end-user tests and in the CLI helpers:
  - sleep so a page or list finishes loading, then act (11);
  - sleep, look once, click again if needed (26);
  - sleep for a server job such as a mail arriving or an export (6);
  - pause between two retries (2);
  - deliberate observation windows in the XSS tests (4); these stay.
- Start with the ten lines in the six shared helper files of the end-user app:
  `MailsList.ts` sleeps 1.2 seconds on every `OpenMail` call, and helpers with
  a sleep are called at 92 places in 19 spec files. Then the 38 sleeps inside
  spec files. The four `MailsTests*.spec.ts` files carry the same three
  helpers copy-pasted, so fix once and copy.
- Use instead: `await expect(locator).toBeVisible()` retries until it is true;
  `expect.poll` asks until a value is there (already used in
  `CreateMailboxSoap.spec.ts`); `toPass` repeats a group of steps.
- No new sleeps: turn on the `no-wait-for-timeout` rule of
  `eslint-plugin-playwright` (it needs ESLint 8.40 or later; the repo has
  8.57), with the four XSS windows allowed.
- The gain for the whole admin run is small: about 25 seconds of 25 minutes,
  about one minute with the notification wait. The value is a tenth of the test
  time, and tests that do not depend on lucky timing.
- A test that passes only thanks to a sleep will fail once the sleep is gone.
  Each one needs a look.
- The time limits cost nothing when a test passes: `BaseTest.doubleTimeout()`
  (400 seconds in 32 admin tests) is never reached by a passing test; the
  slowest one took 45 seconds.

Folding the 241 look-only tests into smoke tests (section 3) saves about 2
minutes at 6 workers; its value is less noise, not speed.

All together: 22–27 minutes today, about 5–6 with 1–3, and about 4 when
everything passes. Improvements 1 and 2 are independent. Suggested order: 2
first (two files, and it gives the single pass), then 1, then measure 3; 4 and
5 alongside. Improvement 6 depends on none of them and can start at any time;
it changes the totals above by seconds only.

Verification while implementing:

- No test runs before or after each step: a run takes too long. The changes
  are made without running the suite in between.
- The suite runs once, after all the improvements in this section are in
  place. Failures found then are fixed at that point.

Not verified:

- The simulated rows come from two local runs against k3d and assume that
  tests running at the same time do not disturb each other.
- `/?domain=` was read in the login page code, not tried on a server.
- The capacity for more than 6 workers.
- Which files must keep their order: COS, account settings and Privacy were
  read; Backup, MTA and the COS settings tests only by name.
- Whether the cleanup script works on the QA servers. On k3d it does not.
- `AdminSideMenu.ts:34`: whether the 500 ms covers the page load or the info
  popup that follows the click. Try removing it on k3d first.
- Which request the Save button sends, to wait for it instead of the
  notification.
- The cost in the end-user tests comes from reading the code: this folder has
  no Allure results for them later than June.

## 9. Next steps

1. Write the repo ownership rule (section 1) in both repos.
2. Agree this design with the QA team and the owners of the open foundation
   branches.
3. Build the functional foundation: typed fixtures for admin session, API client,
   environment and accounts; edition projects; setup project.
4. Move the first small module; define its smoke and critical-path tests.
5. Continue module by module, retiring `test.fail` markers and shallow tests.
6. Record the admin console version under test in the Allure report.
7. Agree the six improvements of section 8 with the QA team, then write the
   implementation plan for them.
