# Selector Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline in the executing session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the gaps left by `2026-12-12-user-facing-selectors.md`: every admin locator matches one element by role and exact accessible name, no locator depends on markup, and lint stops the remaining weak patterns from coming back.

**Architecture:** Phase A gives the console the few names and roles still missing (table labels, the Server Pools heading, the revert button, the primary-bar menu name), test-first. Phase B tightens the e2e screen functions (exact names, pinned labels), uses the Phase A names, then extends `eslint.config.mjs` with `no-restricted-syntax` rules. Task 8 re-checks the end-user app screens, which stay an accepted exception.

**Tech Stack:** Playwright `@playwright/test` 1.66.0, `eslint-plugin-playwright` 2.12.2 (`no-restricted-syntax` is core ESLint), Vitest browser mode, React 19, `@zextras/ui-components`.

**Spec:** the selector audit of the session of 2026-12-15 (sections 1–5, summarised in "Inventory"); no separate spec document.

## Decisions taken with the recommended default (confirm before Task 1)

1. **End-user app screens** (`ApplicationLogic/Application/ApplicationUILogic/**`, ~55 lines of test ids, CSS, `nth`/`first`) stay an accepted exception outside lint, as decided on 2026-12-12. Task 8 only migrates what a fresh accessibility snapshot now names. No tickets for other teams.
2. **Names that change with state stay as an alternation:** `/^(RE-)?INIT DOMAIN$/` (`DelegatedDomainAdmins.ts:7`) and the comboboxes whose placeholder becomes "I want to see this …" once a value is chosen (`ClassOfServiceSideMenu.ts:13`, `LegalHold.ts:8`, `DomainsSideMenu.ts:40`). Only the alternatives the console no longer has are dropped.
3. **Accepted as they are:** `COSList.getColumnCellsTexts` (the column index comes from the header names, not a fixed position), `darkModeHelpers.ts` (`data-darkreader-scheme`: dark mode has no accessible state), the two `toHaveCSS('background-image')` checks (a background is only visible as style), the about 17 `page.getByRole('listbox')` calls with no name (one dropdown is open at a time), `accountDialog` (`DomainsUserNameModal.ts:6`: the dialog is named by an account the callers don't always know, so it is the dialog holding the tabs).

## Inventory (2026-12-15, HEAD `612d04161`)

Admin screens: 0 raw locators, 0 `nth`/`first`, `pnpm lint:e2e` clean. What remains:

| Kind | Where |
|---|---|
| Markup-dependent | `ServerPools.ts:7` (`strong`), `DomainsDetailsWhitelabelSettings.ts:54-56` (clicks an `img`), `Subscription.ts:8-11` (`filter({visible})`), `DomainsSettings.ts:10` (page-wide chip text), `AdminSideMenu.ts:26` (`page.mouse.click(0, 0)`) |
| Unnamed tables | by a column header: `Queue.ts:10`, `ServerPools.ts:19`, `Notifications.ts:12`, `DomainsQuarantine.ts:17`, `BackupServersList.ts:8`, `UserNameAdministrationTab.ts:6`; unscoped: `OutboundFlow.ts:27-28`, `DelegatedDomainAdmins.ts:4`, `DomainsAdministrationRights.ts:4`; `main`-scoped: `Operations.ts:5` |
| Unnamed menu | `AdminSideMenu.ts:6` (header menus `Create`, `Account menu` share the role) |
| Name without `exact` | ~35 `getByRole` calls (list: `grep -rEn "getByRole\('[a-z]+', *\{[^}]*name[^}]*\}" ApplicationLogic/Admin TestsLogic \| grep -v 'exact: *true' \| grep -vE "name: */"`), plus multi-line ones |
| `getByText` without `exact` | `adminActions.ts:42`, `AdminHeaderMenu.ts:10`, `DomainsServices.ts:9-10` |
| Loose regexes / `.or()` | `AntivirusAntispam.ts:17`, `SpecificServerConfiguration.ts:13`, `AdvancedConfiguration.ts:12,20-22`, `NewCOS.ts:6-7,12`, `DomainsCreateTab.ts:20`, `DomainsSideMenu.ts:40` (stale "Start typing the domain") |
| Inconsistent | `Notifications.ts:33-34` (`toHaveAttribute('aria-selected')` vs `{selected}` in `Dashboard.ts:18`) |

## Global Constraints

- Never commit or stage. Each task ends with a proposed commit message; the user commits.
- Never use `git stash`: compare with `git show HEAD:<file>`.
- `AGENTS.md` applies to all production code: no `useMemo`/`useCallback`, no new `Container`/`Row`/`Padding`, SPDX header, named exports, `type` for props, no `eslint-disable`, SonarLint patterns (real `<button type="button">` with button-reset CSS, no `role` on elements with a native equivalent).
- TDD for every production change: write the failing test, run it and show it failing, get the user's explicit approval, then write the fix.
- New UI strings use `t('key', 'English default')`.
- Phase B needs the Phase A build on the k3d, deployed by the user (`cd /home/zarch/zextras/carbonio-k3d && ADMIN_CONSOLE_UI_DIR=/home/zarch/zextras/carbonio-admin-console-ui-1 make upgrade`) or run with `pnpm e2e:dev`.
- E2E runs: from the repository root, `env -u STAGING -u DOMAIN -u NODE_EXTRA_CA_CERTS -u CI pnpm e2e <files> --retries=0 --max-failures=1 --output test-results/<task-name>` (Chromium only).
- Every name is taken from the accessibility tree (`await locator.ariaSnapshot()` in a scratch test, or chrome-devtools `take_snapshot` on `https://localhost:6071` as `zextras@demo.zextras.io` / `assext`), not from the source default: CSS uppercase and translations change it.
- A screen member no spec or screen uses is deleted, not fixed (`grep -rn "<member>" TestsLogic ApplicationLogic`).

### Phase B verification, every task

- [ ] `pnpm --filter @zextras/admin-ui-e2e type-check` and `pnpm lint:e2e`: exit 0, no output.
- [ ] Run the specs that use the changed screens (`grep -rlE "<screenFunction>\(" TestsLogic`). Expected: all pass, `test.fail` tests reported as expected failures.
- [ ] **Negative checks:** for every changed locator used in `not.toBeVisible`, `toBeHidden`, `toHaveCount(0)`: temporarily assert `toBeVisible()` where the element is shown; it must pass. Restore, `diff -q`.
- [ ] **Mutation:** set one changed locator's name to a wrong value; its spec must fail with "element(s) not found". Restore, `diff -q`.

## Review Focus

- **An `exact: true` name that is right in the source and wrong on screen** ("NEXT" vs "Next", "create" vs "Create", "Notifications' List" vs "Notifications List"). Task 5 takes every name from the accessibility tree; its spec run catches any left.
- **A regex pinned to the label of the wrong screen.** "Enable Realtime Scanner" (`backup-server-config.tsx:73`) and "Enable RealTime Scanner" (`general-settings.tsx:81`) are both live; `SpecificServerConfiguration.ts` must pin the one its screen shows. Task 5's run of `Backup.spec.ts` covers it.
- **A negative check that now matches nothing.** `delegatedAdminTableCell(...)` in `DomainsDelegatedAdminsTests.spec.ts:291-292` is asserted `not.toBeVisible`; once the table is named, a wrong name makes it pass for ever. Task 6's negative-check step targets those two lines.
- **Unit tests that found the revert icon as an `img`.** Task 3 changes it to a button in 12 files' trees; it runs the domains and MTA test suites, not only the new test.
- **Strict-mode errors once a menu is named.** If the primary bar's name also matches a header menu, `getByRole('menu', {name})` fails. Task 4 asserts the name is unique.

---

# Phase A: accessible names in the admin console

Every Phase A task: test-first, approval before the fix, then `pnpm --filter <package> test`, `pnpm type-check`, `pnpm lint`.

### Task 1: Name the remaining tables

**Files** (the `Table` `label` prop exists since `c0d4e46ee`, `packages/ui-components/src/components/display/Table.tsx:154,247`):

| Call site | `label` (reuse the section title's key) |
|---|---|
| `packages/ui-components/src/components/custom/notification-view.tsx:306` | `notification.notifications_list` |
| `apps/admin-ui-mta/src/views/mta/stats/mta-stats.tsx:421` | the "Queue" heading's key |
| `apps/admin-ui-mta/src/views/mta/outbound-flow/sections/instances-section.tsx:79` | `mta.instances` ("Instances") |
| `apps/admin-ui-backup/src/views/backup/default-setting/backup-servers-list.tsx:150` | the section heading above it; if none, `t('label.servers_list', 'Servers List')` |
| `apps/admin-ui-domains/src/views/global/global-quarantine/message-list-table.tsx:97` | the section heading above it; if none, `t('label.quarantined_messages', 'Quarantined Messages')` |
| `apps/admin-ui-domains/src/views/global/global-administrators/global-administrators.tsx:106` | `domain.administration_rights` ("Administration Rights") |
| `apps/admin-ui-domains/src/views/edit-account/administration-section/admin-rights-section.tsx:274` | `label.rights_access_control_lists` |
| `apps/admin-ui-domains/src/views/manage/delegates/admin-accounts-table.tsx:77` | the section heading above it; if none, `t('label.delegated_admins', 'Delegated Admins')` |
| `apps/admin-ui-cos/src/views/cos/cos-server-pools/server-pool-table.tsx` (its `Table`) | new prop `label: string`, passed `t('label.server_pools', 'Server Pools')` from `cos-server-pools.tsx:255` |
| `apps/admin-ui-operations/src/views/operations/operations-table.tsx:238` | already `label={label}`; check only |

- Test: one case per call site in the browser test next to it (create `tests/<file>.browser.test.tsx` where none exists), asserting `page.getByRole('table', {name: '<label>', exact: true})` is visible.

**Interfaces:**
- Produces: the names in the table above, used by Task 6.

- [ ] **Step 1:** Write the failing cases.
- [ ] **Step 2:** Run them. Expected: FAIL, no table with that name (operations: PASS; if it fails, add it to the fix). Show the user; wait for approval.
- [ ] **Step 3:** Pass the labels.
- [ ] **Step 4:** Run the cases, then `pnpm test` for the five packages. Expected: PASS, no new failures.
- [ ] **Step 5: Commit message:** `feat: name the remaining admin tables`

### Task 2: Server Pools title is a heading

**Files:**
- Modify: `apps/admin-ui-cos/src/views/cos/cos-server-pools/cos-server-pools.tsx:213` (`ds-text as="strong"` → `as="h2"`, same `weight` and `color`; migrate the surrounding `Container`/`Row` to a `div` + CSS module per AGENTS.md).
- Test: the existing cos-server-pools browser test (`ls apps/admin-ui-cos/src/views/cos/cos-server-pools/tests`), add a case.

**Interfaces:**
- Produces: `getByRole('heading', {name: 'Server Pools', exact: true, level: 2})`.

- [ ] **Step 1:** Test: the heading above is visible.
- [ ] **Step 2:** Run. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3:** Implement. Compare a screenshot of the title before and after (same size and weight).
- [ ] **Step 4:** Run `pnpm --filter <cos package> test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `fix(admin-ui-cos): make the Server Pools title a heading`

### Task 3: The revert-to-inherited icon is a button

**Files:**
- Modify: `apps/admin-ui-domains/src/views/utility/revert-to-inherited-icon.tsx` and `apps/admin-ui-mta/src/views/utility/revert-to-inherited-icon.tsx`: replace `IconCheckbox` with `<button type="button" aria-label={label} onClick={onClick} onMouseDown={preventDefault}>` holding `<ds-icon icon="RefreshOutline" aria-hidden="true">`, button-reset rules in a new `revert-to-inherited-icon.module.css`, inside the same `Tooltip`.
- Test: create `tests/revert-to-inherited-icon.browser.test.tsx` in both `utility` folders.

**Interfaces:**
- Produces: `getByRole('button', {name: 'Click to revert to the inherited value', exact: true})`, used by Task 6.

- [ ] **Step 1:** Test (both apps): render `<RevertToInheritedIcon label="Click to revert to the inherited value" onClick={spy} />`; the button with that name is visible; clicking it calls `spy` once.
- [ ] **Step 2:** Run. Expected: FAIL, no button. Show the user; wait for approval.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `pnpm --filter <domains package> test` and `pnpm --filter <mta package> test`. Expected: PASS; any test that found the icon as `img` is updated to the button.
- [ ] **Step 5: Commit message:** `fix: make the revert-to-inherited icon a button`

### Task 4: The primary bar menu has a name

**Files:**
- Modify: `apps/admin-ui-bootstrap/src/shell/shell-primary-bar.tsx:153`: add `aria-label={t('label.main_menu', 'Main menu')}` next to `role="menu"`.
- Test: the existing shell-primary-bar browser test (`ls apps/admin-ui-bootstrap/src/shell/tests`), add a case.

**Interfaces:**
- Produces: `page.getByRole('menu', {name: 'Main menu', exact: true})`, used by Task 6.

- [ ] **Step 1:** Test: exactly one `menu` named "Main menu" (`toHaveCount(1)`), and it holds the button named "Domains".
- [ ] **Step 2:** Run. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `pnpm --filter <bootstrap package> test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `fix(admin-ui-bootstrap): name the primary bar menu`

### Phase A close

- [ ] `pnpm type-lint` and `pnpm test` at the root: clean.
- [ ] Ask the user to deploy to k3d; full e2e run: no new failures compared with the run before Task 1.

---

# Phase B: tighten the e2e locators

Paths are relative to `packages/e2e/ApplicationLogic/Admin/AdminUILogic/Components/` unless shown in full.

### Task 5: Exact names and pinned labels (no console change needed)

**Files:** every file listed by the Inventory rows "Name without `exact`", "`getByText` without `exact`", "Loose regexes / `.or()`", "Inconsistent", plus `packages/e2e/ApplicationLogic/Admin/adminActions.ts`.

**Rules:**
- Every string or template `name` gets `exact: true`; every string `getByText` gets `{exact: true}`. `adminNotifications().withText` becomes `region.getByText(text, {exact: true})`.
- `COSList.ts:13`: `{name: new RegExp(`^Copy ${escapeRegExp(cosName)}$`, 'i')}` (the list shows names in lowercase); add `escapeRegExp(text: string): string` to `adminActions.ts` and use it in `Notifications.ts:21`, `Dashboard.ts:18`, `domainsDistributionList.ts:20` too.
- Pinned labels (verify each in the accessibility tree): `Definition Update Frequency`, `Enable Realtime Scanner` (or `Enable RealTime Scanner`, whichever `SpecificServerConfiguration`'s screen shows), `Purge old configuration`, `Maximum Operation per Account`, `Thread number for items`, `Thread number for accounts`, `GAL folder name`.
- `NewCOS.ts`: the header's "Create New COS" reaches `CreateNewCos` (`apps/admin-ui-cos/src/views/app-view.tsx:29-33`): keep only `Class of service name`, and `nextButton` becomes `{name: '<name on screen>', exact: true}`. If the snapshot shows the legacy form ("Cos Name") instead, keep only that one.
- `DomainsSideMenu.ts:40`: drop `Start typing the domain` (no longer in the console).
- `DomainsServices.ts:9-10`: exact full sentence from the tree. Delete `ldapStatus` if unused.
- `Notifications.ts:33-34`: `filterTab` gains a `selected?: boolean` option like `Dashboard.ts:18`; assert `toBeVisible()` on `filterTab(label, true)` and `filterTab('ALL', false)`.
- `AdminHeaderMenu.ts:10`: `getByText(name, typeof name === 'string' ? {exact: true} : undefined)`.

- [ ] Rewrite, verify (Phase B verification; mutation: rename `Enable Realtime Scanner` to the other variant, `Backup.spec.ts` must fail), commit message: `test(e2e): match exact names and the labels the console shows`

### Task 6: Use the Phase A names

**Files:** `Notifications/Notifications.ts`, `MailTransferAgent/Queue.ts`, `MailTransferAgent/OutboundFlow.ts`, `Backup/BackupServersList.ts`, `Domains/DomainsQuarantine.ts`, `Domains/DomainsAdministrationRights.ts`, `Domains/UserNameAdministrationTab.ts`, `Domains/DelegatedDomainAdmins.ts`, `ClassOfService/ServerPools.ts`, `Operations/Operations.ts`, `Domains/DomainsDetailsWhitelabelSettings.ts`, `AdminSideMenu.ts`, `Subscription/Subscription.ts`, `TestsLogic/AdminUITests/Subscription.spec.ts`, `Domains/DomainsSettings.ts`.

**Interfaces:** Consumes Tasks 1–4. Member names stay, so specs need no edit except `Subscription.spec.ts`.

**Rules:**
- Every table: `getByRole('table', {name, exact: true})` with Task 1's names; drop the column-header filters and their comments.
- `ServerPools.title`: Task 2's heading.
- `refreshColorNumberButton`: `getByRole('button', {name: 'Click to revert to the inherited value', exact: true})` inside the same group.
- `AdminSideMenu`: `menu` = Task 4's named menu. `openMenuTab` closes the tooltip with `page.keyboard.press('Escape')`; if the tooltip stays (check with the spec run), use `page.getByRole('main').hover()` instead. No coordinates.
- `Subscription.breadcrumbs` is replaced by `breadcrumbNav = page.getByRole('navigation', {name: 'Breadcrumb', exact: true})`; the spec asserts `await expect(screen.breadcrumbNav).toMatchAriaSnapshot(<template>)`. The template is a partial snapshot holding the current item "Subscriptions", copied from `ariaSnapshot()` (hidden elements are not in it, so no `visible` filter).
- `DomainsSettings.sendNotificationsToInput`: if the tree shows the field as a group named by its label, scope the text to it (`getByRole('group', {name: '<label>', exact: true}).getByText(...)`); otherwise keep it and leave the comment as it is.

- [ ] Rewrite, verify. Negative checks: `DomainsDelegatedAdminsTests.spec.ts:291-292` (Review Focus). Mutation: give `queue().table` the name `Instances`; `MTAComponentSecond.spec.ts` must fail. Commit message: `test(e2e): find tables, menus and icons by their new names`

### Task 7: Lint the remaining weak patterns

**Files:** `packages/e2e/eslint.config.mjs` (second config block, the one that ignores `ApplicationUILogic`), `packages/e2e/README.md`.

**Interfaces:** Consumes Tasks 5–6 (the rules must report nothing).

Rules, `no-restricted-syntax` as `error`, one selector per entry with its message:

| Forbids | esquery selector |
|---|---|
| a string name without `exact` | `CallExpression[callee.property.name='getByRole'] > ObjectExpression:has(> Property[key.name='name'][value.type='TemplateLiteral'], > Property[key.name='name'][value.type='Literal']:not([value.regex])):not(:has(> Property[key.name='exact']))` |
| string `getByText`/`getByLabel`/`getByPlaceholder` without `exact` | `CallExpression[callee.property.name=/^getBy(Text|Label|Placeholder)$/][arguments.0.type=/^(Literal|TemplateLiteral)$/][arguments.length=1]` |
| `filter({visible})` | `CallExpression[callee.property.name='filter'] > ObjectExpression > Property[key.name='visible']` |
| coordinate input | `MemberExpression[property.name='mouse']` |
| markup roles | `CallExpression[callee.property.name='getByRole'][arguments.0.value=/^(img|strong|generic|presentation|none)$/]` |

- [ ] **Step 1:** Add the rules. `pnpm lint:e2e`: exit 0, no output. If a selector reports a call that Tasks 5–6 deliberately kept, fix the selector, not the call.
- [ ] **Step 2: Mutation:** add, one at a time, to `AdminSideMenu.ts`: `page.getByRole('button', {name: 'x'})`, `page.getByText('x')`, `menu.filter({visible: true})`, `page.mouse.click(0, 0)`, `page.getByRole('img')`. Each must be reported with its message. Restore, `diff -q`.
- [ ] **Step 3:** README "Selectors" section: add the five rules and the accepted exceptions from Decisions 2–3.
- [ ] **Step 4:** Full run: no new failures compared with the run before Task 1.
- [ ] **Step 5: Commit message:** `chore(e2e): forbid inexact names, visibility filters, coordinates and markup roles`

### Task 8: Re-check the end-user app screens

**Files:** `packages/e2e/ApplicationLogic/Application/ApplicationUILogic/**`.

- [ ] Take an accessibility snapshot of each end-user screen at `https://localhost/` (login, header, side menu, settings, mails list/detail/new mail, chats) as a test user from `TestData/PlaywrightProjectsData.json`.
- [ ] Each locator with a `// No accessible name in …` comment (45) whose element now has a role and name: rewrite by the rules of Tasks 5–6 and remove its comment. The rest stay as they are.
- [ ] If none changed, record that in the commit message and stop. Otherwise verify (specs: `grep -rl ApplicationUILogic TestsLogic`), commit message: `test(e2e): user-facing locators where the end-user app now names its elements`
