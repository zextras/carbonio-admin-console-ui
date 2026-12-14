# User-Facing Selectors Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline in the executing session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every locator in `packages/e2e` finds its element the way a user does (role and accessible name, label, visible text), with no CSS classes, test ids, `name` attributes or positional picks, and lint keeps it that way.

**Architecture:** Phase A gives the admin console the accessible roles and names the tests need but cannot find today (dialogs, tabs, menu groups, labelled values, wizard steps, table names, subscription sections), each test-first in `packages/ui-components` or the owning app. Phase B rewrites the e2e screen functions batch by batch against the deployed build, then turns on `eslint-plugin-playwright` rules that forbid the old patterns. The end-user app (shell, mails, chats: other repositories) is migrated where it already exposes roles; what it doesn't expose stays, documented, outside the new lint rules.

**Tech Stack:** Playwright `@playwright/test` 1.66.0, `eslint-plugin-playwright` 2.12.2, Vitest browser mode (`vitest/browser`, `vitest-browser-react`), React 19, `@zextras/ui-components`.

**Spec:** the analysis in the session of 2026-12-12 (summarised in "Inventory" below); there is no separate spec document.

## Decisions taken with the recommended default (confirm before Task 1)

1. **Phase A is a separate branch and PR, merged and deployed before Phase B.** Without it, about 120 locators stay positional or class-based.
2. **End-user app locators without a role or name stay**, each with a comment naming the missing name, and `ApplicationLogic/Application/ApplicationUILogic/**` is left out of the new lint rules. No tickets for other teams.
3. **Lint enforcement (Task 18) is in scope.**

## Inventory (2026-12-12, HEAD `c0e1fd26b`)

About 445 lines in 75 of 138 files use a weak selector:

| Where | Lines |
|---|---|
| Admin screens `ApplicationLogic/Admin/AdminUILogic/Components`: Domains 191, Storage 30, MailTransferAgent 24, Modals 19, Subscription 14, AdminSideMenu 13, Notifications 9, ClassOfService 9, Backup 8, Operations 6, Dashboard 6, LabeledValue 3, Home 1 | 335 |
| `ApplicationLogic/Admin/adminActions.ts` | 3 |
| End-user app screens `ApplicationLogic/Application/ApplicationUILogic` | 75 |
| Specs and helpers in `TestsLogic` | ~33 |

| Kind | Count |
|---|---|
| `nth()` / `first()` / `last()` | 106 |
| Text in CSS (`:has-text`, `text=`, `"Save"`, `ds-text:text-is`) | ~100 |
| Class names (`[class*=…]`) | 77 |
| `data-testid` | 60 |
| `[name="…"]` | 50 |
| `>>` chaining | 22 |

Recount with:

```bash
cd packages/e2e
grep -rhE '\.locator\(|\.nth\(|\.(first|last)\(\)|data-testid|getByTestId' ApplicationLogic TestsLogic | wc -l
```

## Global Constraints

- Never commit or stage (the user's instruction of 2026-12-14; Tasks 1–3 were committed before it). Each task ends with a proposed commit message; the user commits.
- Never use `git stash`: compare against the committed version with `git show HEAD:<file>`.
- `AGENTS.md` applies to all production code: no `useMemo`/`useCallback`, no new `Container`/`Row`/`Padding`, SPDX header, named exports, `type` for props, no `eslint-disable`, SonarLint patterns (real `<button type="button">`, no index keys, cognitive complexity ≤ 15).
- TDD for every production change: write the failing test, run it and show it failing, get the user's explicit approval, then write the fix.
- New UI strings use `t('key', 'English default')`; translations come from the separate i18n repository.
- Phase B needs the Phase A build on the k3d. The user deploys it (`cd /home/zarch/zextras/carbonio-k3d && ADMIN_CONSOLE_UI_DIR=/home/zarch/zextras/carbonio-admin-console-ui-1 make upgrade`); change no tracked file in `carbonio-k3d`.
- E2E runs: from the repository root, `env -u STAGING -u DOMAIN -u NODE_EXTRA_CA_CERTS -u CI pnpm e2e <files> --retries=0 --max-failures=1 --output test-results/<task-name>` (Chromium only). Stop at once if the user asks.
- `ATC06-01-06` stays skipped; the `test.fail` tests (`AccountConfigHidesChatAndFiles`, `DarkModeOverriddenByUserPreference`) stay `test.fail`.
- Full-run baseline: 306 passed, 1 skipped.

### Locator rules (Phase B)

1. `getByRole(role, {name, exact: true})`, scoped to the nearest named container: `getByRole('dialog', {name})`, `getByRole('tablist')`, `getByRole('group', {name})`, `getByRole('row').filter({hasText})`, `getByRole('region', {name})`.
2. `getByLabel(label, {exact: true})` for form fields (replaces every `[name="…"]`).
3. `getByText(text, {exact: true})` / `getByPlaceholder` for text without a role.
4. `getByTestId('icon: X')` only in end-user app screens, for icon-only buttons with no `aria-label`.
5. Never `page.locator`, `nth`, `first`, `last`, `>>`; narrow the scope or `.filter({has: …})` instead.
6. Take every role and name from the accessibility tree, not from the screen: `take_snapshot` (chrome-devtools MCP) on `https://localhost:6071` logged in as `zextras@demo.zextras.io` / `assext`, or `await locator.ariaSnapshot()` in a scratch test. Required fields include the trailing ` *`; labels shown in capitals may be capitals only through CSS.
7. A screen member no spec uses is deleted, not migrated (`grep -rn "<member>" TestsLogic ApplicationLogic`).

### Phase B verification, every task

- [ ] `pnpm --filter @zextras/admin-ui-e2e type-check` and `pnpm lint:e2e`: no output, exit 0.
- [ ] Find the specs that use the changed screens: `grep -rlE "<screenFunction>\(" TestsLogic` for each screen function, and run them (command above). Expected: all pass, `test.fail` tests reported as expected failures.
- [ ] **Negative checks.** For every changed locator used in `not.toBeVisible`, `toBeHidden`, `not.toBeAttached`, `toHaveCount(0)` or `isHidden()`: temporarily add `await expect(<locator>).toBeVisible()` at the point in a spec where the element is shown, run it, it must pass; restore the file and check with `diff -q <backup> <file>`.
- [ ] **Mutation.** Change the `name` of one migrated locator per task to a wrong value, run its spec: it must fail with "element(s) not found"; restore and `diff -q`.

## Review Focus

- **A negative check on a locator that matches nothing.** `not.toBeVisible()` then passes for ever. Covered by the "Negative checks" step of every Phase B task.
- **Strict-mode errors after dropping `.first()`/`.last()`.** They appear only when a dialog opens over a page with a same-named button ("Create", "Cancel", "Close"). Every action button inside a dialog is scoped to `getByRole('dialog', {name})`; Task 6's run covers each wizard's last step.
- **Names that differ between screen and accessibility tree.** CSS uppercase ("NEXT", "PROFILE"), the required ` *`, translations. Rule 6 above; Task 1–8 tests assert the exact name.
- **Elements `getByRole` skips.** `aria-hidden` elements (the chevron in `list-panel-item.tsx:67`, `requiredMark`) are invisible to it; a click that used to hit them must target the named control instead. Covered by running each batch's specs.
- **Duplicate menu entries across sections.** "White-label Settings", "Authentication", "ActiveSync", "2-Factor-Authentication" exist under both Global and Details; only the groups from Task 4 tell them apart. Task 10's mutation targets one of them.

---

# Phase A: accessible markup in the admin console

Every Phase A task: test-first, approval before the fix, then `pnpm --filter <package> test`, `pnpm type-check`, `pnpm lint`. Tests are Vitest browser tests (`.browser.test.tsx`, imports as in `packages/ui-components/src/components/inputs/tests/labeled-value.browser.test.tsx`).

### Task 1: Modals are named dialogs

**Files:**
- Modify: `packages/ui-components/src/components/feedback/CustomModal.tsx` (`ModalContent`, ~line 162), `packages/ui-components/src/components/feedback/Modal.tsx`, `packages/ui-components/src/components/feedback/modal-components/ModalHeader.tsx:34`
- Test: create `packages/ui-components/src/components/feedback/tests/modal.browser.test.tsx`

**Interfaces:**
- Produces: `CustomModalProps` gains `labelledBy?: string` and `label?: string`; `ModalHeaderProps` gains `titleId?: string`. Every `Modal` renders `role="dialog"` named by its title. Phase B uses `page.getByRole('dialog', {name: '<title>', exact: true})`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('is a modal dialog named by its title', async () => {
  await render(<Modal open title="Delete account" onClose={noop}>Body</Modal>);
  const dialog = page.getByRole('dialog', { name: 'Delete account', exact: true });
  await expect.element(dialog).toBeVisible();
  await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
});

it('names a CustomModal from its label', async () => {
  await render(<CustomModal open label="Choose a server" onClose={noop}>Body</CustomModal>);
  await expect.element(page.getByRole('dialog', { name: 'Choose a server', exact: true })).toBeVisible();
});
```

- [ ] **Step 2: Run** `pnpm vitest run packages/ui-components/src/components/feedback/tests/modal.browser.test.tsx`. Expected: FAIL, no element with role dialog. Show the user; wait for approval.
- [ ] **Step 3: Implement.** `ModalContent` gets `role="dialog"`, `aria-modal="true"`, `aria-labelledby={labelledBy}`, `aria-label={labelledBy ? undefined : label}`. `Modal` creates the id with `useId()`, passes it as `titleId` to `ModalHeader` (set as `id` on the title `ds-text`) and as `labelledBy` to `CustomModal`.
- [ ] **Step 4: Run** the test file. Expected: PASS. Then `pnpm --filter @zextras/ui-components test`: no new failures.
- [ ] **Step 5: Commit message:** `feat(ui-components): expose modals as named dialogs`

### Task 2: Modal overlays (wizards and side panels) are named dialogs

**Files:**
- Modify: `packages/ui-components/src/components/custom/modal-overlay.tsx`, and its 15 call sites: `apps/admin-ui-domains/src/views/global/global-administrators/global-administrators.tsx`, `global/global-quarantine/message-view-modal.tsx`, `details/virtual-hosts-certificates/domain-virtual-hosts.tsx`, `manage/address-book/domain-address-book.tsx`, `manage/delegates/manage-delegates.tsx`, `manage/active-sync/active-sync.tsx`, `manage/mailing-list/domain-mailing-list.tsx`, `manage/accounts/manage-accounts.tsx`; `apps/admin-ui-mta/src/views/mta/stats/mta-stats.tsx`; `apps/admin-ui-storage/src/views/data-volumes/volumes-list.tsx`, `hsm/hsm-setting-panel.tsx`, `s3-connectors/s3-connector-list-panel.tsx`; `apps/admin-ui-operations/src/views/operations/done-detail-panel.tsx`, `operation-state-detail-panel.tsx`; `packages/ui-components/src/components/custom/notification-view.tsx`
- Test: create `packages/ui-components/src/components/custom/tests/modal-overlay.browser.test.tsx`

**Interfaces:**
- Produces: `ModalOverlayProps.label: string` (required, so every call site must name its overlay). Phase B replaces `[class*="overlayContainer"]`, `[class*="_overlayContainer_"]`, `[class*="_subOverlayContainer"]`, `[class*="ModalOverlayContainer"]` with `getByRole('dialog', {name: '<label>', exact: true})`.

- [ ] **Step 1: Write the failing test**

```tsx
it('is a modal dialog named by its label', async () => {
  await render(<ModalOverlay open label="New Distribution List">Body</ModalOverlay>);
  const dialog = page.getByRole('dialog', { name: 'New Distribution List', exact: true });
  await expect.element(dialog).toBeVisible();
  await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
});
```

- [ ] **Step 2: Run** it. Expected: FAIL (and a type error until the prop exists). Show the user; wait for approval.
- [ ] **Step 3: Implement.** `role="dialog"`, `aria-modal="true"`, `aria-label={label}` on the `subOverlayContainer` div. At each call site pass the overlay's visible title (reuse the `t()` key the title already uses; if the title changes per step or mode, pass the wizard/panel name).
- [ ] **Step 4: Run** the test, then `pnpm test` (all apps touched), `pnpm type-check`. Expected: PASS, no new failures.
- [ ] **Step 5: Commit message:** `feat(ui-components): expose modal overlays as named dialogs`

### Task 3: TabBar is a tab list

**Files:**
- Modify: `packages/ui-components/src/components/navigation/TabBar.tsx` (`TabBar` container and both item branches, lines 149–180); check that `apps/admin-ui-domains/src/views/edit-account/parts/reused-default-tab-bar.tsx`, `apps/admin-ui-domains/src/views/manage/mailing-list/edit-mailing-detail/reused-default-tab-bar.tsx`, `apps/admin-ui-mta/src/views/mta/stats/sections/reused-default-tab-bar.tsx` spread `...rest` onto their root; add it where missing.
- Test: create `packages/ui-components/src/components/navigation/tests/tab-bar.browser.test.tsx`

**Interfaces:**
- Produces: container `role="tablist"`, each item `role="tab"`, `aria-selected`, `aria-disabled`. The `data-testid="tab${index}"` attributes stay (other tests may use them). Phase B replaces `[class*="tabItem"]`, `div[class*=tabItemSelected]` with `getByRole('tab', {name, exact: true})` and `{selected: true}`.

- [ ] **Step 1: Write the failing test**

```tsx
it('renders tabs with the selected one marked', async () => {
  await render(
    <TabBar items={[{ id: 'admin', label: 'ADMIN' }, { id: 'user', label: 'END USER' }]} selected="user" onChange={noop} />,
  );
  await expect.element(page.getByRole('tablist')).toBeVisible();
  await expect.element(page.getByRole('tab', { name: 'END USER', selected: true })).toBeVisible();
  await expect.element(page.getByRole('tab', { name: 'ADMIN', selected: false })).toBeVisible();
});
```

- [ ] **Step 2: Run** it. Expected: FAIL, no tablist. Show the user; wait for approval.
- [ ] **Step 3: Implement** the roles above, passed by `TabBar` to both `DefaultTabBarItem` and `item.CustomComponent`.
- [ ] **Step 4: Run** the test, then `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `feat(ui-components): expose TabBar as a tab list`

### Task 4: Side-menu item lists are named groups

**Files:**
- Modify: `packages/ui-components/src/components/custom/list-items.tsx`; its 13 call sites (`grep -rn "<ListItems" apps --include=*.tsx | grep -v test`), passing the title of the `ListPanelItem` right above each.
- Test: `packages/ui-components/src/components/custom/tests/list-items.browser.test.tsx` (add a case)

**Interfaces:**
- Produces: `ListItemsProps.label: string` (required); the root renders `role="group"` and `aria-label={label}`. Phase B: `page.getByRole('group', {name: 'Details', exact: true}).getByRole('button', {name: 'White-label Settings', exact: true})`.

- [ ] **Step 1: Write the failing test**

```tsx
it('groups its items under the section name', async () => {
  setupBrowserTest(<ListItems label="Details" items={[{ id: 'saml', name: 'SAML', isSelected: true }]} selectedOperationItem="" setSelectedOperationItem={noop} />);
  const group = page.getByRole('group', { name: 'Details', exact: true });
  await expect.element(group.getByRole('button', { name: 'SAML', exact: true })).toBeVisible();
});
```

- [ ] **Step 2: Run** it. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3: Implement**, update the 13 call sites.
- [ ] **Step 4: Run** the test file, `pnpm test`, `pnpm type-check`. Expected: PASS.
- [ ] **Step 5: Commit message:** `feat(ui-components): name the side-menu item groups`

### Task 5: LabeledValue links its value to its label

**Files:**
- Modify: `packages/ui-components/src/components/inputs/labeled-value.tsx`
- Test: `packages/ui-components/src/components/inputs/tests/labeled-value.browser.test.tsx` (add a case)

**Interfaces:**
- Produces: label `<span role="term" id={labelId}>`, value `<span role="definition" aria-labelledby={labelId}>` (`labelId` from `useId()`, only when `label` is set). Phase B: `labeledValue(page, label)` in `packages/e2e/ApplicationLogic/Admin/AdminUILogic/Components/LabeledValue.ts` becomes `page.getByRole('definition', {name: label, exact: true})`, same signature and return meaning (the value element).

- [ ] **Step 1: Write the failing test**

```tsx
it('exposes the value as a definition named by the label', async () => {
  await render(<LabeledValue label="Accounts" value="42" />);
  await expect.element(page.getByRole('definition', { name: 'Accounts', exact: true })).toHaveTextContent('42');
});
```

- [ ] **Step 2: Run** it. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file (the existing geometry tests must still pass), `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `feat(ui-components): link LabeledValue values to their labels`

### Task 6: Wizard steps are buttons with the current step marked

**Files:**
- Modify: `StepNavigator` in `packages/ui-components/src/components/custom/horizontal-wizard-layout.tsx:15-70` and `horizontal-wizard-layout-v2.tsx:16-66`; button-reset rules in their `.module.css`.
- Test: `packages/ui-components/src/components/custom/tests/horizontal-wizard-layout.test.tsx` and `horizontal-wizard-layout-v2.test.tsx` (add a case each)

**Interfaces:**
- Produces: the clickable step row becomes `<button type="button" aria-label="Step <n>: <label>" aria-current={isActive ? 'step' : undefined} onClick={onClick}>` (`t('label.step', 'Step')`); the label `ds-text` changes from `as="h2"` to `as="span"` (a heading may not sit inside a button). The position prefix keeps the last step ("CREATE", "ADD") distinct from the wizard's action button of the same name. Phase B replaces `ds-text:text-is("Members")`, `"DELEGATES"`, `ds-icon[icon="PowerOutline"]` with `dialog.getByRole('button', {name: /^Step \d+: Members$/})` (or the exact name from the accessibility tree).

- [ ] **Step 1: Write the failing tests** (both files): render a three-step wizard, current step index 1; assert `getByRole('button', {name: '<step 2 label>'})` has `aria-current="step"` and step 1's button has none; click step 1's button and assert the step callback fired.
- [ ] **Step 2: Run** them. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3: Implement.** Check the label still renders at the same size (compare before/after screenshots of one wizard in `pnpm test:watch` or the k3d console).
- [ ] **Step 4: Run** both files, `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `feat(ui-components): make wizard steps buttons and mark the current one`

### Task 7: Legacy tables carry a name

**Files:**
- Modify: `packages/ui-components/src/components/display/Table.tsx:243`; the call sites of the tables behind these e2e screens (find each by the column header text the screen or its spec asserts, `grep -rn "'<header>'" apps/<app>/src`): `Storage/DataVolumes.ts`, `Storage/S3Connectors.ts`, `Storage/HSMSettings.ts`, `MailTransferAgent/Queue.ts`, `Domains/UserNameDelegatesTab.ts` (two tables), `Domains/DomainsResourcesList.ts`, `Domains/DomainsGlobalAddressList.ts`, `Domains/DomainsDetailsSAML.ts`, `Domains/DomainsRestoreAccountList.ts`, `Domains/domainsDistributionList.ts`, `Operations/Operations.ts`. Skip call sites that use the new data-table (`aria-label` is already required there).
- Test: `packages/ui-components/src/components/display/tests/Table.test.tsx` (add a case)

**Interfaces:**
- Produces: `TableProps.label?: string`, rendered as `aria-label` on `<table>`. Label = the visible title of the section holding the table. Phase B: `getByRole('table', {name})`, rows via `getByRole('row').filter({hasText})`.

- [ ] **Step 1: Write the failing test:** render `<Table label="Data volumes" headers={…} rows={…} />`, assert `screen.getByRole('table', {name: 'Data volumes'})` exists.
- [ ] **Step 2: Run** it. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3: Implement**, set the labels at the call sites.
- [ ] **Step 4: Run** the file, `pnpm test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `feat(ui-components): name the tables`

### Task 8: Subscription page sections and values have roles

**Files:**
- Modify (`apps/admin-ui-subscription/src/views/subscription/parts/`): `cards/data-validity.tsx:27`, `cards/subscription-expiry.tsx:42`, `cards/last-data-sent.tsx:27`, the status card (`cards/subscription-status.tsx`), `cards/bundle-card-active.tsx:20`, `cards/edition-card-inactive.tsx:33`, `cards/bundle-card-inactive.tsx:22`, `sections/details-section.tsx:27`, `sections/activation-token-section.tsx:146-246`.
- Test: the existing browser tests next to those files (`ls apps/admin-ui-subscription/src/views/subscription/**/tests`); add cases there.

**Interfaces:**
- Produces:
  - each card is `<section aria-labelledby={titleId}>` with the card title's id → `getByRole('region', {name: 'Status' | 'Expires on' | '<edition name>'})`;
  - the Details and Activation token toggles get `aria-expanded` and `aria-controls` → `getByRole('button', {name: 'Details', expanded: true})` replaces the `ChevronUp` icon checks;
  - activation token detail items use the `term`/`definition` pattern of Task 5 → `getByRole('definition', {name})` replaces `_detailItem_`/`_detailValue_`;
  - the activation menu list gets `role="menu"`, its entries `role="menuitem"` → `getByRole('menu')`, `getByRole('menuitem', {name})`.
  - The trial banner and badge get no change: the tests read them with `getByText` (ATC06-01-06 is skipped anyway).

- [ ] **Step 1: Write the failing tests**, one per bullet, with the names above.
- [ ] **Step 2: Run** them. Expected: FAIL. Show the user; wait for approval.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm --filter <subscription package> test`. Expected: PASS.
- [ ] **Step 5: Commit message:** `feat(admin-ui-subscription): give the subscription sections roles and names`

### Phase A close

- [ ] `pnpm type-lint` and `pnpm test` at the root: clean.
- [ ] Ask the user to deploy the build to the k3d (command in Global Constraints) and confirm the console login at `https://localhost:6071`.
- [ ] Full e2e run before Phase B: baseline unchanged (306 passed, 1 skipped). Phase A must not break the current locators except those that pointed at a replaced class; fix those in Phase B's first task, not by reverting Phase A.

---

# Phase B: migrate the e2e locators

Every Phase B task: follow the Locator rules, then the Phase B verification steps. Paths are relative to `packages/e2e/ApplicationLogic/Admin/AdminUILogic/Components/` unless shown in full.

### Task 9: Shared pieces

**Files:** `AdminSideMenu.ts`, `LabeledValue.ts`, `Notifications/Notifications.ts`, `Modals/*.ts` (`CreateResourceModal`, `CreateAccountWizardModal`, `DeleteCosModal`), `packages/e2e/ApplicationLogic/Admin/adminActions.ts`.

**Interfaces:**
- Consumes: Tasks 1–5, 7.
- Produces: `labeledValue(page, label)` keeps its signature. `AdminSideMenu` tabs become `page.getByRole('button', {name: '<view label>', exact: true})` (the primary bar already sets `aria-label={view.label}`, `apps/admin-ui-bootstrap/src/shell/shell-primary-bar.tsx:57`). Notification filters become tabs (Task 3).

- [ ] Rewrite, verify (Phase B verification), commit message: `test(e2e): user-facing locators in the shared admin screens`

### Task 10: Domains side menu and lists

**Files:** `Domains/DomainsSideMenu.ts`, `Domains/DomainsList.ts`, `Domains/DomainsCreateTab.ts`, `Domains/DomainsSettings.ts`, `Domains/DomainsServices.ts`, `Domains/DomainsQuarantine.ts`, `Domains/DomainsActiveSync.ts`, `Domains/DomainsGlobalGeneralSettings.ts`, `Domains/DomainsGlobalWhitelabelSettings.ts`, `Domains/DomainsAdministratorsModal.ts`, `Domains/DelegatedDomainAdmins.ts`.

**Interfaces:**
- Consumes: Tasks 2, 3, 4.
- Produces: every `*Item` of `domainsSideMenu` is `getByRole('group', {name: 'Global' | 'Details' | 'Manage'}).getByRole('button', {name, exact: true})`; the `nth(0)`/`nth(1)` pairs disappear. Member names are unchanged, so specs need no edit.
- The mutation for this task: give `detailsWhitelabelSettingItem` the group name `'Global'`; ATC02-02-03 must fail.

- [ ] Rewrite, verify, commit message: `test(e2e): user-facing locators in the domains menu and global screens`

### Task 11: Domain detail screens

**Files:** `Domains/DomainsDetailsWhitelabelSettings.ts`, `Domains/DomainsDetailsSAML.ts`, `Domains/DomainsTwoFactorAuthentication.ts`, `Domains/DomainsVirtualHostsAndCertificates.ts`, `Domains/DomainsDetailsMailboxQuota.ts`, `Domains/DomainsAuth.ts`, `Domains/DomainsGlobalAddressList.ts`.

- [ ] Rewrite, verify, commit message: `test(e2e): user-facing locators in the domain detail screens`

### Task 12: Domain management screens

**Files:** `Domains/domainsDistributionList.ts`, `Domains/DomainsResourcesList.ts`, `Domains/DomainsRestoreAccountList.ts`, `Domains/DomainsDelegatedAdminsModal.ts`, `Domains/DomainsAdministrationRights.ts`, `Domains/DomainsDeleteAccountModal.ts`, `Domains/DomainsUserNameModal.ts`, `Domains/UserNameGeneralTab.ts`, `Domains/UserNameProfileTab.ts`, `Domains/UserNameConfigurationTab.ts`, `Domains/UserNameDelegatesTab.ts`.

**Interfaces:**
- Consumes: Tasks 1, 2, 6, 7.
- Every action button in a wizard is scoped to its dialog: `dialog.getByRole('button', {name: 'Create', exact: true})` replaces `button:has-text("Create")` + `.last()`.

- [ ] Rewrite, verify, commit message: `test(e2e): user-facing locators in the domain management screens`

### Task 13: Class of Service and Storage

**Files:** `ClassOfService/*.ts`, `Storage/*.ts`.

- [ ] Rewrite, verify, commit message: `test(e2e): user-facing locators in the COS and storage screens`

### Task 14: Mail Transfer Agent, Backup, Operations, Dashboard, Home

**Files:** `MailTransferAgent/*.ts`, `Backup/*.ts`, `Operations/Operations.ts`, `Dashboard/Dashboard.ts`, `Home/Home.ts`.

- [ ] Rewrite, verify, commit message: `test(e2e): user-facing locators in the MTA, backup, operations and dashboard screens`

### Task 15: Subscription

**Files:** `Subscription/SubscriptionPage.ts`, `Subscription/Subscription.ts`. Remove the "Accessibility gap" comments that Task 8 resolves.

**Interfaces:** Consumes Task 8.

- [ ] Rewrite, verify, commit message: `test(e2e): user-facing locators in the subscription screens`

### Task 16: End-user app screens

**Files:** `packages/e2e/ApplicationLogic/Application/ApplicationUILogic/`: `Pages/LoginPage.ts`, `Pages/BaseApplicationPage.ts` (`appLocators`), `Components/HeaderMenu.ts`, `Components/SideMenu.ts`, `Components/Settings/*.ts`, `Components/Mails/*.ts`, `Components/Chats/**/*.ts`.

- [ ] Take an accessibility snapshot of each end-user screen at `https://localhost/` (log in as a test user from `TestData/PlaywrightProjectsData.json`).
- [ ] Rewrite every locator the snapshot gives a role and name for.
- [ ] Each one that stays: one comment above it, `// No accessible name in <shell|mails|chats>: <what is missing>`.
- [ ] Verify (Phase B verification; the specs are listed by `grep -rl ApplicationUILogic TestsLogic`), commit message: `test(e2e): user-facing locators in the end-user app screens`

### Task 17: Specs and helpers

**Files:** `packages/e2e/TestsLogic/AdminUITests/DomainsComponent/{DomainsGlobalTests,DomainsTests,DomainsDelegatedAdminsTests,DomainsDetailsTests,DomainsAdministratorsTests,DomainsUserAccountSettingsTests}.spec.ts`, `StorageComponent/ServerDetailsTests.spec.ts`, `TestsLogic/uiHelpers/darkModeHelpers.ts`.

- [ ] Move each raw locator into the screen function it belongs to (README: "A test calls the functions of the screen it drives"), written by the Locator rules.
- [ ] Verify, commit message: `test(e2e): move the remaining raw locators into their screens`

### Task 18: Lint enforcement and README

**Files:** `packages/e2e/eslint.config.mjs`, `packages/e2e/README.md`.

**Interfaces:** Consumes Tasks 9–17 (the rules must report nothing outside the end-user screens).

- [ ] **Step 1:** Read the option format of `no-restricted-locators` in `packages/e2e/node_modules/eslint-plugin-playwright/docs/rules/no-restricted-locators.md`.
- [ ] **Step 2:** For `TestsLogic/**/*.ts` and `ApplicationLogic/**/*.ts`, ignoring `ApplicationLogic/Application/ApplicationUILogic/**`, turn on as `error`: `playwright/no-raw-locators`, `playwright/no-nth-methods`, `playwright/prefer-native-locators`, `playwright/no-restricted-locators` (forbid `getByTestId`).
- [ ] **Step 3:** `pnpm lint:e2e`. Expected: exit 0, no output.
- [ ] **Step 4: Mutation:** add `const probe = page.locator('div').first();` to `AdminSideMenu.ts`; `pnpm lint:e2e` must report `no-raw-locators` and `no-nth-methods`; restore, `diff -q`.
- [ ] **Step 5:** README: replace "The only lint is `pnpm lint:e2e`, which forbids fixed waits" with the new rule list, and add a "Selectors" section with the Locator rules (1–7) and the end-user screen exception.
- [ ] **Step 6:** Full run. Expected: 306 passed, 1 skipped (or the new total if Tasks 9–17 removed unused members, with no new failure).
- [ ] **Step 7: Commit message:** `chore(e2e): forbid raw, positional and test-id locators`
