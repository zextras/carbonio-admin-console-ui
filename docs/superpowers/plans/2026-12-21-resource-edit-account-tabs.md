# Resource Editor on the Account Tabs — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline in the executing session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Open calendar resources in the account editor (`EditAccount`) inside `ModalOverlay`, in a resource mode without USER PREFERENCES / SECURITY tabs and with the resource fields in GENERAL.

**Architecture:** `EditAccount` and `useAccountFormProvider` take `kind: AccountKind` (`'account'` default). Resource mode swaps two save dependencies (rename, modify attributes) for calendar-resource calls, skips account-only loads, hides person/quota/session parts, adds a `ResourceFields` block, uses `ResourceDeleteDialog`, and uses `calresource` as grant target type. The resources page renders `EditAccount kind="resource"`; the old side panel is deleted.

**Tech Stack:** React 19 (React Compiler: no `useMemo`/`useCallback`), TanStack Form/Query, `@zextras/ui-components`, `@zextras/ui-shared` (`soapFetch`), Vitest browser mode + MSW.

**Spec:** `docs/superpowers/specs/2026-12-21-resource-edit-account-tabs-design.md`

## Global Constraints

- `AGENTS.md` rules: SPDX header, named exports, arrow components, `Array<T>`, no `eslint-disable`, no `any` in new code, no `Container`/`Row`/`Padding` in new code (div + Tailwind / CSS module), `readonly` props on `function` components, cognitive complexity ≤ 15.
- Accounts must behave exactly as before: every existing `views/edit-account/tests/*` file stays green unmodified (except where a task names it).
- Resource tabs: `general`, `profile`, `configuration`, `administration`, plus `delegates` when advanced. Never `user_preferences` / `security`.
- Run vitest from the app dir: `cd apps/admin-ui-domains && pnpm vitest run <path>`. Gates: `pnpm --filter @zextras/admin-ui-domains type-check` and `lint`.
- Do not commit: the user commits manually; report a commit message at the end.

## Review Focus

1. **Account regression** — an account opened in `EditAccount` still shows USER PREFERENCES/SECURITY, surname check, quota and sessions. Test: Task 5 `keeps every tab for accounts` + existing edit-account suite.
2. **Saving a resource with an untouched Display Name / no `sn`** — must not show "Surname is required". Test: Task 5 `saves resource fields through ModifyCalendarResource`.
3. **Scheduling policy round-trip** — the select shows the policy derived from the two attributes and writes both. Test: Task 2 `schedulePolicyAttrs` round-trip + Task 5 `writes both scheduling attributes`.
4. **Multi-valued invites saved via ModifyCalendarResource** — ", "-joined chip value split into repeated attributes. Test: Task 3 `toModifyAttrList splits multi-valued attributes`.
5. **Delete from the resource editor** closes the modal and refreshes the list. Test: Task 6 `deletes a resource from the editor header`.

---

### Task 1: Verify account APIs on a calendar resource (user-assisted)

**Files:** none (findings go to the ledger as `Ruling:` lines).

- [ ] **Step 1:** Ask the user to log into `https://localhost:6071/carbonioAdmin` and run, in the browser devtools console on that origin, this snippet with a real resource id/name filled in:

```js
const RES_ID = '<resource-id>'; const RES_NAME = '<resource@domain>';
const call = (api, body) => fetch(`/service/admin/soap/${api}Request`, { method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ Body: { [`${api}Request`]: { _jsns: 'urn:zimbraAdmin', ...body } } }) })
  .then((r) => r.json()).then((j) => [api, j.Body.Fault?.Reason?.Text ?? 'OK', j.Body]);
Promise.all([
  call('GetAccount', { account: { by: 'id', _content: RES_ID } }),
  call('GetGrants', { target: { type: 'account', by: 'name', _content: RES_NAME } }),
  call('GetGrants', { target: { type: 'calresource', by: 'name', _content: RES_NAME } }),
]).then(console.table);
```

  (No write calls — ModifyAccount is not probed; resource mode uses ModifyCalendarResource regardless.)
- [ ] **Step 2:** Record outcomes. Expected: `GetAccount` OK with an `account[0].a` list containing `zimbraCalResType`. If GetAccount faults, STOP — the reuse approach is invalid; report to the user. Record which GetGrants target type returns OK; Task 3's `grantTargetType('resource')` uses that one (`calresource` by default).

---

### Task 2: Resource constants and account-kind helpers

**Files:**
- Create: `apps/admin-ui-domains/src/views/manage/resources/resource-constants.ts`
- Create: `apps/admin-ui-domains/src/views/edit-account/account-kind.ts`
- Modify: `views/manage/resources/use-create-resource-form.ts`, `views/manage/resources/create-resource.tsx` (import constants from `resource-constants`)
- Test: `views/manage/resources/tests/resource-constants.test.ts`, `views/edit-account/tests/account-kind.test.ts`

**Interfaces:**
- Produces (`resource-constants.ts`): move `RESOURCE_TYPE`, `TRUE_FALSE`, `STATUS`, `SCHEDULE_POLICY_TYPE`, `resolveSchedulePolicy` verbatim from `resource-edit-detail-view.tsx`, plus
  ```ts
  export type SchedulePolicy = (typeof SCHEDULE_POLICY_TYPE)[keyof typeof SCHEDULE_POLICY_TYPE];
  export function schedulePolicyAttrs(policy: SchedulePolicy): {
    zimbraCalResAutoAcceptDecline: 'TRUE' | 'FALSE';
    zimbraCalResAutoDeclineIfBusy: 'TRUE' | 'FALSE';
  };
  ```
  (AUTO_ACCEPT → TRUE/TRUE, MANUAL_ACCEPT → FALSE/TRUE, AUTO_ACCEPT_ALWAYS → TRUE/FALSE, NO_AUTO_ACCEPT → FALSE/FALSE — same mapping as the old `handleSave`.)
- Produces (`account-kind.ts`):
  ```ts
  export type AccountKind = 'account' | 'resource';
  export function editAccountTabIds(kind: AccountKind, isAdvanced: boolean): Array<string>;
  export function grantTargetType(kind: AccountKind): 'account' | 'calresource';
  ```
  Tab order follows `edit-account.tsx` (`GENERAL_SECTION, PROFILE, CONFIGURATION, USER_PREFERENCES, SECURITY, ADMINISTRATION`, then `DELEGATES` if advanced); resource drops `USER_PREFERENCES` and `SECURITY`.

- [ ] **Step 1: Failing tests**

```ts
it.each([1, 2, 3, 4] as const)('round-trips policy %i', (policy) => {
  const a = schedulePolicyAttrs(policy);
  expect(resolveSchedulePolicy(a.zimbraCalResAutoAcceptDecline, a.zimbraCalResAutoDeclineIfBusy)).toBe(policy);
});
expect(schedulePolicyAttrs(SCHEDULE_POLICY_TYPE.MANUAL_ACCEPT)).toEqual({
  zimbraCalResAutoAcceptDecline: 'FALSE', zimbraCalResAutoDeclineIfBusy: 'TRUE' });

expect(editAccountTabIds('account', false)).toEqual(['general','profile','configuration','user_preferences','security','administration']);
expect(editAccountTabIds('resource', true)).toEqual(['general','profile','configuration','administration','delegates']);
expect(grantTargetType('account')).toBe('account');
expect(grantTargetType('resource')).toBe('calresource');
```
- [ ] **Step 2:** Run both files — Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement; keep `resource-edit-detail-view.tsx` re-exporting nothing new (it is deleted in Task 6); switch the two importers to `resource-constants`.
- [ ] **Step 4:** Run both files + `views/manage/resources/tests` — Expected: PASS.

---

### Task 3: Calendar-resource save dependencies and grant target type

**Files:**
- Modify: `apps/admin-ui-domains/src/services/modify-account.ts` (extract the attribute-list builder)
- Create: `apps/admin-ui-domains/src/services/use-cal-resource-account-mutations.ts`
- Modify: `services/use-account-grants.ts`, `views/edit-account/delegates-section/utils.tsx` (+ its callers)
- Test: `services/tests/modify-account-attrs.test.ts`

**Interfaces:**
- Produces: `export function toModifyAttrList(modifiedData: Record<string, unknown>): Array<{ n: string; _content: string }>` (current body of `modifyAccountRequest`; `modifyAccountRequest` calls it).
- Produces (`use-cal-resource-account-mutations.ts`), variable shapes identical to the account hooks so they slot into `SaveDeps`:
  ```ts
  export function useRenameCalResourceAccount(): UseMutationResult<unknown, Error, { id: string; newName: string }>;
  export function useModifyCalResourceAttributes(): UseMutationResult<unknown, Error, { id: string; modifiedData: Record<string, any> }>;
  ```
  using `renameCalendarResource` and `modifyCalendarResource(id, toModifyAttrList(modifiedData))`.
- `useAccountGrants(account, targetType: 'account' | 'calresource' = 'account')`; `DelegateTarget` gains `targetType?: 'account' | 'calresource'` (default `'account'`) used in `buildAdminRightEnvelope`; thread it from every caller (`grep -n "buildAdminRightEnvelope(" views/edit-account/delegates-section/utils.tsx`) via a `targetType` parameter, sourced in components from `grantTargetType(useAccountForm().kind)` (Task 4 adds `kind` to the context).
- If `SaveDeps` types (`save/types.ts`) are `ReturnType<typeof useRenameAccount>`, widen them to the shared variable shape (e.g. `UseMutationResult<unknown, Error, {id; newName}>`) so both hooks fit.

- [ ] **Step 1: Failing test**

```ts
expect(toModifyAttrList({ zimbraPrefCalendarForwardInvitesTo: 'a@x.com, b@x.com', description: 'd' })).toEqual([
  { n: 'zimbraPrefCalendarForwardInvitesTo', _content: 'a@x.com' },
  { n: 'zimbraPrefCalendarForwardInvitesTo', _content: 'b@x.com' },
  { n: 'description', _content: 'd' },
]);
expect(toModifyAttrList({ zimbraPrefCalendarForwardInvitesTo: '' })).toEqual([
  { n: 'zimbraPrefCalendarForwardInvitesTo', _content: '' },
]);
```
- [ ] **Step 2:** Run — Expected: FAIL (`toModifyAttrList` missing).
- [ ] **Step 3:** Implement extraction, hooks, grant target type threading.
- [ ] **Step 4:** Run the new test + `views/edit-account/tests` (delegates/add-delegate files) — Expected: PASS, no account behaviour change.

---

### Task 4: Resource mode in the account form provider

**Files:**
- Modify: `views/edit-account/account-form-provider.tsx`, `views/edit-account/account-form-context.ts`
- Test: covered by Task 5's browser tests (provider is exercised through `EditAccount`)

**Interfaces:**
- `useAccountFormProvider({ account, onSaved, onDomainRenamed, kind = 'account' }: { …; kind?: AccountKind })`.
- `AccountFormContextValue` gains `kind: AccountKind`.
- Resource mode: pass `undefined` to `useSignatures`, `useUserSessions`, `useOtpList`, `useCredentialList`, `useAccountQuota`; disable `useQuotaNotificationConfig` (pass `isAdvanced && kind === 'account'`); `saveDeps.renameAccount = kind === 'resource' ? renameCalResource : renameAccount` (both hooks called unconditionally), same for `modifyAccountAttributes`; skip the `!values.sn?.trim()` check; `useAccountGrants(account, grantTargetType(kind))`.

- [ ] **Step 1:** Implement (tests are Task 5's; they are written first there — do Task 5 Step 1–2 before this step if executing strictly TDD; ledger the ordering as a ruling).
- [ ] **Step 2:** Run `views/edit-account/tests` — Expected: PASS (accounts unchanged).

---

### Task 5: EditAccount resource UI (tabs, GENERAL, delete)

**Files:**
- Modify: `views/edit-account/edit-account.tsx`, `views/edit-account/general-section.tsx`, `views/edit-account/general-section/account-info-fields.tsx`
- Create: `views/edit-account/general-section/resource-fields.tsx`
- Test: `views/edit-account/tests/edit-resource.browser.test.tsx`

**Interfaces:**
- `EditAccountProps` gains `kind?: AccountKind` (default `'account'`), passed to the provider; tabs built from `editAccountTabIds(kind, isAdvanced)` mapped to the existing labels.
- `export const ResourceFields = () => …` (reads `useAccountForm()` + `useSetAccountValues()`): heading `t('label.resource', 'Resource')`; Select Type (`label.meeting_room` "Meeting Room" = Location, `label.equipment` "Equipment"); Select "Set Policy" (4 options with the old labels) whose `onChange` writes both attrs from `schedulePolicyAttrs`, selection from `resolveSchedulePolicy`; Select "Auto-Refuse" (Yes/No → TRUE/FALSE on `zimbraCalResAutoDeclineRecurring`); NumberInputs "Maximum Conflict Allowed" / "% Maximum Conflict Allowed"; LabeledValues Server (`zimbraMailHost`), ID (`zimbraId`), Creation Date (`zimbraCreateTimestamp`, `dd MMM yyyy | HH:mm`, `--` if absent). Layout with divs + Tailwind.
- GENERAL in resource mode: `ResourceFields` first; `AccountInfoFields` hides quota bar, surname/initials/name row, user-type LabeledValue and OTP count; `QuotaDisplay` and `SessionsTable` not rendered.
- Header delete in resource mode opens `ResourceDeleteDialog` (`resourceId=account.id`, `resourceName=account.name`, `isAccountClosed` from form `zimbraAccountStatus === 'closed'`, `onDeleted` → `onDeleted(); onClose()`).

- [ ] **Step 1: Failing browser tests** (`edit-resource.browser.test.tsx`; mocks: `GetAccount` returning a resource with `displayName`, `zimbraCalResType=Location`, `zimbraCalResAutoAcceptDecline=TRUE`, `zimbraCalResAutoDeclineIfBusy=TRUE`, `zimbraMailHost`, `zimbraAccountStatus=active`, `zimbraCOSId`; `SearchDirectory` cos; render `<EditAccount kind="resource" …>` with `withDomainIdRoute`):
  - `shows the resource tabs only` → GENERAL/PROFILE/CONFIGURATION/ADMINISTRATION visible; `USER PREFERENCES`, `SECURITY` not in document.
  - `keeps every tab for accounts` → same render with `kind` omitted shows `USER PREFERENCES` and `SECURITY`.
  - `shows the resource block and hides person fields` → heading `Resource`, `Meeting Room` selected, `mail.example.com` shown; label `Surname` and text `Storage usage` absent.
  - `saves resource fields through ModifyCalendarResource` → fill "Maximum Conflict Allowed" `3`, click `Save`; interceptor `ModifyCalendarResource` params `a` contains `{ n: 'zimbraCalResMaxNumConflictsAllowed', _content: '3' }`; no `Surname is required`; end on `Changes have been saved successfully` and Save hidden.
  - `writes both scheduling attributes` → choose "Handle acceptance, automatic rejection in case of conflict", Save; `a` contains AutoAcceptDecline `FALSE` and AutoDeclineIfBusy `TRUE`; end on the success snackbar.
  - `renames through RenameCalendarResource` → change `User` to `room2`, Save; interceptor `RenameCalendarResource` `newName` = `room2@example.com`; end on success snackbar.
  - `opens the resource delete dialog from the header` → click `delete` → `You are deleting <name>` visible, `Close the resource` enabled.
- [ ] **Step 2:** Run the file — Expected: FAIL (`kind` ignored, tabs present, Surname shown).
- [ ] **Step 3:** Implement Task 4 then this task's UI.
- [ ] **Step 4:** Run the file and all of `views/edit-account/tests` — Expected: PASS.

---

### Task 6: Resources page opens the editor in ModalOverlay; remove the side panel

**Files:**
- Modify: `views/manage/resources/domain-resources.tsx`
- Delete: `views/manage/resources/resource-edit-detail-view.tsx`, `views/manage/resources/tests/resource-edit-detail-view.browser.test.tsx`
- Modify: `views/manage/resources/tests/domain-resources.browser.test.tsx`

**Interfaces:**
- Render `<ModalOverlay open label={selectedResource.name} maxWidth="58.75rem"><EditAccount kind="resource" account={{ id, name }} onClose={…} onSaved={refreshResources} onDeleted={refreshResources} /></ModalOverlay>` where `refreshResources` invalidates `[...domainQueryKeys.all, 'cal-resource-list']`.

- [ ] **Step 1: Update failing tests** in `domain-resources.browser.test.tsx`: the two "opens the edit view…" tests now mock `GetAccount` (resource attrs) instead of `GetCalendarResource` and assert the tab `GENERAL` is visible and `USER PREFERENCES` is absent; add `deletes a resource from the editor header` → open row, click `delete`, `Delete it instead`, poll `DeleteCalendarResource` id, end on `Resource has been deleted successfully` and the modal gone.
- [ ] **Step 2:** Run — Expected: FAIL (side panel still used).
- [ ] **Step 3:** Implement; delete the old view and its test; `grep -rn "resource-edit-detail-view" apps/admin-ui-domains/src` → no hits.
- [ ] **Step 4:** Run `views/manage/resources` — Expected: PASS.

---

### Task 7: Whole-branch verification

- [ ] `pnpm --filter @zextras/admin-ui-domains type-check` and `lint` — Expected: clean.
- [ ] `cd apps/admin-ui-domains && pnpm vitest run` — Expected: all pass.
- [ ] Resources + edit-account browser tests 3× — Expected: green every run.
- [ ] Ask the user to open a resource on the dev server: tabs, Resource block, save a field, rename, Delete dialog (cancel).
