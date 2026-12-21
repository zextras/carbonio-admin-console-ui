# Resources list → DataTable Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline in the executing session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Domains → Manage → Resources on the new DataTable with Type column/filter, copyable email, Edit/Delete row actions and bulk Close (with per-resource undo) / Delete, and fix CO-4977.

**Architecture:** The page mirrors `views/manage/mailing-list/domain-mailing-list.tsx`: server-side state via `useServerTableState`, rows flattened from `SearchDirectory` `calresource` entries into a `ResourceRow`. Bulk actions go through two pure batch services whose responses are correlated per resource via `requestId`, orchestrated by a `useResourceBulkActions` hook plugged into `DataTableBulkBar`.

**Tech Stack:** React 19 (React Compiler — no `useMemo`/`useCallback`), TanStack Table/Query, `@zextras/ui-components` DataTable, `@zextras/ui-shared` (`soapFetch`, `batchService`, LDAP helpers), Vitest browser mode + MSW.

**Spec:** `docs/superpowers/specs/2026-12-21-resources-datatable-design.md`

## Global Constraints

- Follow `AGENTS.md`: SPDX header, named exports, arrow-function components, `Array<T>`, no `eslint-disable`, no `any` casts, no IIFE, no `Container`/`Row`/`Padding` in new or touched code, `globalThis` over `window`, cognitive complexity ≤ 15, `readonly` props on `function` components.
- Browser tests: no `getByTestId` for app content, `afterEach(resetMockWorker)`, poll interceptors (`expect.poll`), every mutation test ends on an ordered post-action UI signal.
- Persistence key: `admin.domains.resources`. Search debounce: 700 ms. Page size: `RECORD_DISPLAY_LIMIT` (10).
- Last Access format: `yy/MM/dd | HH:mm`; absent → `t('label.never_logged_in', 'Never logged In')`.
- Status values: `active`, `closed` (filter); Type values: `Location`, `Equipment` (`RESOURCE_TYPE`).
- All user copy via `t(key, default)`; no translation JSON files exist in the repo.
- Single test: `pnpm vitest run <file>` from repo root. App gates: `pnpm --filter @zextras/admin-ui-domains type-check`, `pnpm --filter @zextras/admin-ui-domains lint`.

## Review Focus

1. **Search text with `*`, `(`, `)` or `\`** → treated literally, no LDAP error. Test: Task 1 escape tests + Task 4 browser test asserting the escaped query.
2. **Bulk Close on a mix that includes already-closed rows** → closed rows are not sent; undo never reopens them. Test: Task 6 `skips already closed resources`.
3. **Bulk action where every request faults** → selection kept, no undo toast, error snackbar. Test: Task 6 `keeps the selection when every close fails`.
4. **Selection then page change / search** → selection cleared, bulk bar gone. Test: Task 6 `clears the selection when changing page`.
5. **Search while on page 2** → request goes back to offset 0 and system resources stay excluded. Test: Task 4 `returns to the first page when searching` + Task 2 exclusion unit tests.

---

### Task 1: Escape LDAP filter values in the shared search builder (CO-4977)

**Files:**
- Modify: `packages/ui-shared/src/utils/ldap-search-filter.ts`
- Modify: `packages/ui-shared/src/exports.ts` (export the new function next to `buildSearchFilterQuery` — it appears in two export blocks, lines ~228 and ~298; add it where the matching block applies)
- Test: `packages/ui-shared/src/utils/tests/ldap-search-filter.test.ts`

**Interfaces:**
- Produces: `escapeLdapFilterValue(value: string): string` (RFC 4515: `\`→`\5c`, `*`→`\2a`, `(`→`\28`, `)`→`\29`, NUL→`\00`). `buildSearchFilterQuery` escapes `searchStr` before building clauses; signature unchanged.

- [ ] **Step 1: Write the failing tests**

```ts
test('escapeLdapFilterValue escapes RFC 4515 special characters', () => {
	expect(escapeLdapFilterValue('a*(b)\\c\0')).toBe('a\\2a\\28b\\29\\5cc\\00');
	expect(escapeLdapFilterValue('plain.text@x')).toBe('plain.text@x');
});

test('buildSearchFilterQuery escapes the search text', () => {
	expect(buildSearchFilterQuery('a*(', '', '', ['mail'])).toBe('(|(mail=*a\\2a\\28*))');
});
```

- [ ] **Step 2: Run** `pnpm vitest run packages/ui-shared/src/utils/tests/ldap-search-filter.test.ts` — Expected: FAIL (`escapeLdapFilterValue` not exported).
- [ ] **Step 3: Implement** `escapeLdapFilterValue` with `replaceAll` / a single regex literal (escape `\` first), use it in `buildSearchFilterQuery`, export it.
- [ ] **Step 4: Run** the same file — Expected: PASS (all pre-existing cases too). Then run consumers: `pnpm vitest run apps/admin-ui-domains/src/views/manage apps/admin-ui-domains/src/views/global apps/admin-ui-cos/src/views/cos` — Expected: PASS.
- [ ] **Step 5: Commit** `fix(ui-shared): escape LDAP special characters in directory search (CO-4977)`

---

### Task 2: Resource list query and row model

**Files:**
- Modify: `apps/admin-ui-domains/src/services/use-cal-resource.ts` (add `zimbraCalResType` to `RESOURCE_ATTRS`; use the exclusion helper in `useCalResourceList`)
- Create: `apps/admin-ui-domains/src/views/manage/resources/resource-row.ts`
- Test: `apps/admin-ui-domains/src/views/manage/resources/tests/resource-row.test.ts`
- Test: `apps/admin-ui-domains/src/services/tests/use-cal-resource-query.test.ts`

**Interfaces:**
- Produces (in `use-cal-resource.ts`): `withSystemResourceExclusion(query: string): string` — `''` → `'(!(zimbraIsSystemAccount=TRUE))'`; otherwise `` `(&${query}(!(zimbraIsSystemAccount=TRUE)))` ``.
- Produces (in `resource-row.ts`):
  ```ts
  export type ResourceRow = {
    id: string; name: string; displayName: string; status: string;
    type: string; lastLogon: string | undefined; description: string;
    entry: ResourceEntry; // original, passed to ResourceEditDetailView
  };
  export function toResourceRow(entry: ResourceEntry): ResourceRow;
  export function formatLastAccess(timestamp: string | undefined, neverLabel: string): string;
  ```
  Missing attributes become `''` (except `lastLogon`: `undefined`). `ResourceEntry` is the type already exported from `services/use-cal-resource.ts`.

- [ ] **Step 1: Write the failing tests**

```ts
// use-cal-resource-query.test.ts
expect(withSystemResourceExclusion('')).toBe('(!(zimbraIsSystemAccount=TRUE))');
expect(withSystemResourceExclusion('(|(mail=*a*))')).toBe(
  '(&(|(mail=*a*))(!(zimbraIsSystemAccount=TRUE)))',
);

// resource-row.test.ts
const entry = { id: 'r1', name: 'room@x.com', a: [
  { n: 'displayName', _content: 'Room' }, { n: 'zimbraAccountStatus', _content: 'closed' },
  { n: 'zimbraCalResType', _content: 'Location' }, { n: 'description', _content: 'Big' },
] };
expect(toResourceRow(entry)).toEqual({ id: 'r1', name: 'room@x.com', displayName: 'Room',
  status: 'closed', type: 'Location', lastLogon: undefined, description: 'Big', entry });
expect(formatLastAccess(undefined, 'Never')).toBe('Never');
const local = new Date(Date.UTC(2026, 1, 15, 23, 5));
expect(formatLastAccess('20260215230500.000Z', 'Never')).toBe(format(local, 'yy/MM/dd | HH:mm'));
expect(formatLastAccess('20260215230500.000Z', 'Never')).toMatch(/ \| \d{2}:05$/);
```

- [ ] **Step 2: Run** both files — Expected: FAIL (modules/exports missing).
- [ ] **Step 3: Implement** the two helpers and `toResourceRow`; wire `withSystemResourceExclusion(params.query)` into `useCalResourceList`'s `queryFn`; add `zimbraCalResType` to `RESOURCE_ATTRS`.
- [ ] **Step 4: Run** both files — Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin-ui-domains): resource row model and correct system-resource exclusion (CO-5100, CO-4977)`

---

### Task 3: Batch close/restore and delete services

**Files:**
- Create: `apps/admin-ui-domains/src/services/batch-cal-resource-service.ts`
- Test: `apps/admin-ui-domains/src/services/tests/batch-cal-resource-service.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type BatchOutcome = { succeededIds: Array<string>; failedIds: Array<string> };
  export function parseBatchOutcome(
    response: Record<string, unknown> | undefined, responseKey: string, requestedIds: Array<string>,
  ): BatchOutcome;
  export function batchSetCalResourceStatus(
    items: Array<{ id: string; status: string }>,
  ): Promise<BatchOutcome>;
  export function batchDeleteCalResources(ids: Array<string>): Promise<BatchOutcome>;
  ```
- Request shape (via `batchService` from `@zextras/ui-shared`): `{ _jsns: 'urn:zimbra', onerror: 'continue', ModifyCalendarResourceRequest: [{ _jsns: 'urn:zimbraAdmin', requestId: id, id, a: [{ n: 'zimbraAccountStatus', _content: status }] }] }`; delete uses `DeleteCalendarResourceRequest: [{ _jsns: 'urn:zimbraAdmin', requestId: id, id }]`.
- `parseBatchOutcome`: succeeded = requested ids whose `requestId` appears in `response[responseKey]` (array); everything else requested is failed (covers `Fault[]` entries and missing responses). Order follows `requestedIds`.

- [ ] **Step 1: Write the failing tests** (pure parser only; request shape is pinned in Task 6 browser tests)

```ts
const res = { ModifyCalendarResourceResponse: [{ requestId: 'a' }, { requestId: 'c' }],
  Fault: [{ requestId: 'b', Reason: { Text: 'no' } }] };
expect(parseBatchOutcome(res, 'ModifyCalendarResourceResponse', ['a', 'b', 'c']))
  .toEqual({ succeededIds: ['a', 'c'], failedIds: ['b'] });
expect(parseBatchOutcome(undefined, 'DeleteCalendarResourceResponse', ['a']))
  .toEqual({ succeededIds: [], failedIds: ['a'] });
```

- [ ] **Step 2: Run** the file — Expected: FAIL.
- [ ] **Step 3: Implement** the parser and the two services.
- [ ] **Step 4: Run** the file — Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin-ui-domains): batch services for closing and deleting resources (CO-5100)`

---

### Task 4: Resources page on DataTable (columns, toolbar, states)

**Files:**
- Rewrite: `apps/admin-ui-domains/src/views/manage/resources/domain-resources.tsx`
- Create: `apps/admin-ui-domains/src/views/manage/resources/resource-columns.tsx`
- Create: `apps/admin-ui-domains/src/views/manage/resources/domain-resources.module.css` (copy the subset of `mailing-list.module.css` classes actually used)
- Rewrite: `apps/admin-ui-domains/src/views/manage/resources/tests/domain-resources.browser.test.tsx`

**Interfaces:**
- Consumes: `toResourceRow`, `formatLastAccess`, `ResourceRow` (Task 2); `useCalResourceList`; `escapeLdapFilterValue` indirectly via `buildSearchFilterQuery(debouncedSearch, statusFilter, typeFilter)`; `statusFilterToLdap(values, 'zimbraAccountStatus' | 'zimbraCalResType')`; `getStatusDisplay`, `getAccountStatusBadgeTone` (`utils/status.ts`).
- Produces: `buildResourceColumns(t: TFunction): Array<DataTableColumnDef<ResourceRow>>` with ids `displayName`, `name`, `type`, `status`, `lastAccess`, `description`; only `displayName`/`name` sortable; `name` has `meta.copyable`. `RESOURCE_SORTABLE_IDS = new Set(['displayName', 'name'])`.
- Copy (exact): heading `t('label.resources', 'Resources')`; subtitle `t('label.resource_count', '{{count}} resources', { count })`; button `t('label.create_resource', 'Create resource')`; search label/placeholder `t('label.i_am_looking_for_this_resource', "I'm looking for this resource…")`; column headers Resource / Email / Type / Status / Last Access / Description; filter options Active / Closed / Location / Equipment; error `t('label.error_loading_resources', 'Failed to load resources. Please try again.')`.
- Catalog count: second `useCalResourceList` with `query: ''`, `offset: 0`, `limit: 1`.

- [ ] **Step 1: Write the failing browser tests** — fixtures from the old file plus `zimbraCalResType`; `afterEach(resetMockWorker)`; `interceptSearchDirectory(handler)` collecting calls (pattern: `interceptDynamicSearchDirectory` in `domain-mailing-list.browser.test.tsx`). Tests:
  - `renders the Resources heading and catalog count` → heading `Resources`, text `3 resources`.
  - `renders the expected column headers` → Resource, Email, Type, Status, Last Access, Description, `Filters` button.
  - `displays resource rows` → names, emails, `Location`/`Equipment`, `Active`/`Closed` badges, `Never logged In`, descriptions.
  - `formats last access in 24-hour time` → text matching `/^26\/02\/15 \| \d{2}:\d{2}$/` for a `…143000.000Z` fixture, and for a `…230000.000Z` fixture the hour is not `11`.
  - `sends the status and type filters in the query` → apply Closed + Equipment in the Filters dialog; poll a call whose query contains `zimbraAccountStatus=closed` and `zimbraCalResType=Equipment`.
  - `escapes special characters in the search query` → fill `a*(`; poll a call containing `a\2a\28`.
  - `always excludes system resources` → every call's query ends with `(!(zimbraIsSystemAccount=TRUE)))` or equals `(!(zimbraIsSystemAccount=TRUE))`.
  - `returns to the first page when searching` → 15 fixtures, go to Next page (poll offset 10), type search, poll a later call with offset 0.
  - `shows the empty state` → `This list is empty.` and the search stays enabled.
  - `shows the error state` → 500 Fault on SearchDirectory → `Something went wrong`.
  - `opens the create wizard` → click `Create resource` → `Create Resource` visible.
  - `opens the edit view on row click` → `GetCalendarResource` interceptor (old test fixture) → row email visible in the panel.
- [ ] **Step 2: Run** `pnpm vitest run apps/admin-ui-domains/src/views/manage/resources/tests/domain-resources.browser.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement** the page following `domain-mailing-list.tsx` structure (no row actions/bulk yet); state the edit view with `useState<ResourceRow | null>` and render `ResourceEditDetailView selectedResource={row.entry}`; cells are module-level components (S6478).
- [ ] **Step 4: Run** the file — Expected: PASS. Run `pnpm --filter @zextras/admin-ui-domains type-check` and `lint` — Expected: clean.
- [ ] **Step 5: Commit** `feat(admin-ui-domains): migrate the Resources list to DataTable (CO-5100)`

---

### Task 5: Edit / Delete row actions; restyle the delete dialog

**Files:**
- Modify: `apps/admin-ui-domains/src/views/manage/resources/domain-resources.tsx`
- Modify: `apps/admin-ui-domains/src/views/manage/resources/resource-delete-dialog.tsx` (replace `Container`/`Row`/`Padding` with divs + Tailwind/CSS module; texts unchanged)
- Test: `apps/admin-ui-domains/src/views/manage/resources/tests/domain-resources.browser.test.tsx`
- Test (regression only): `apps/admin-ui-domains/src/views/manage/resources/tests/resource-delete-dialog.browser.test.tsx`

**Interfaces:**
- Row actions (menu mode, default): `{ id: 'edit', label: t('label.edit_resource', 'Edit resource') }`, `{ id: 'delete', label: t('label.delete_resource', 'Delete resource'), danger: true }`; `getRowLabel={(row) => row.displayName || row.name}`.
- Delete opens `ResourceDeleteDialog` with `resourceId={row.id}`, `resourceName={row.name}`, `isAccountClosed={row.status === 'closed'}`, `onClose`/`onDeleted` → close dialog (list refresh comes from the mutation's invalidation).

- [ ] **Step 1: Write the failing tests**
  - `opens the edit view from the row action menu` → click `Actions for Conference Room A`, menuitem `Edit resource` → panel shows `room1@example.com`.
  - `deletes a resource from the row action menu` → menuitem `Delete resource` → dialog `You are deleting room1@example.com`; `DeleteCalendarResource` interceptor; click `Delete it instead`; poll the interceptor's `id` = `res-1`; end on the success snackbar `Resource has been deleted successfully`.
  - `disables Close in the delete dialog for a closed resource` → open on `Projector` → button `Close the resource` disabled.
- [ ] **Step 2: Run** the page test file — Expected: new tests FAIL.
- [ ] **Step 3: Implement** row actions + dialog state; restyle `resource-delete-dialog.tsx`.
- [ ] **Step 4: Run** the page test file and `resource-delete-dialog.browser.test.tsx` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin-ui-domains): edit and delete actions on resource rows (CO-5100)`

---

### Task 6: Bulk Close (with per-resource undo) and Delete

**Files:**
- Create: `apps/admin-ui-domains/src/views/manage/resources/use-resource-bulk-actions.ts`
- Modify: `apps/admin-ui-domains/src/views/manage/resources/domain-resources.tsx`
- Test: `apps/admin-ui-domains/src/views/manage/resources/tests/domain-resources.browser.test.tsx`

**Interfaces:**
- Consumes: `batchSetCalResourceStatus`, `batchDeleteCalResources`, `BatchOutcome` (Task 3); `ResourceRow` (Task 2); `rowSelection`/`setRowSelection` from `useServerTableState`.
- Produces:
  ```ts
  export const RESOURCE_BULK_CLOSE = 'close';
  export const RESOURCE_BULK_DELETE = 'delete';
  export function useResourceBulkActions(rows: Array<ResourceRow>): {
    bulkActions: Array<DataTableBulkAction>;
    onBulkAction: (event: DataTableBulkActionEvent) =>
      Promise<{ undo?: { message: string; onUndo: () => void } } | undefined>;
  };
  ```
  `bulkActions`: `{ id: 'close', label: t('label.close', 'Close'), reversible: true }`, `{ id: 'delete', label: t('label.delete', 'Delete'), danger: true }`. Import `DataTableBulkBar` and `type DataTableBulkActionEvent` from `@zextras/ui-components` (already exported).
- Behaviour (exact copy):
  - Close targets = selected rows with `status !== 'closed'`; none → info snackbar `t('label.resources_already_closed', 'The selected resources are already closed')`, resolve.
  - Total failure (0 succeeded) → error snackbar `Could not close the selected resources` / `Could not delete the selected resources`, then **throw** (bulk bar keeps selection; no undo).
  - Partial → warning snackbar `t('label.bulk_partial', '{{ok}} succeeded, {{failed}} failed', …)`.
  - Close success returns `undo.message = t('label.resources_closed_count', '{{count}} resources closed', { count: succeeded })`; `onUndo` calls `batchSetCalResourceStatus` with each succeeded id's previous status, then invalidates and snackbars `Resources restored` (or error `Could not restore all resources` if any failed).
  - Delete success → success snackbar `t('label.resources_deleted_count', '{{count}} resources deleted', …)`.
  - After any request: `queryClient.invalidateQueries({ queryKey: [...domainQueryKeys.all, 'cal-resource-list'] })`.
- Page wiring: `enableRowSelection`, `state={{ sorting, pagination, rowSelection }}`, `onRowSelectionChange={setRowSelection}`, `onPaginationChange` wrapper that also clears `rowSelection`; `<DataTableBulkBar actions={bulkActions} onBulkAction={onBulkAction} />` after the filter chips (no `enableSelectAllMatching`).

- [ ] **Step 1: Write the failing tests** — helper `interceptBatch(handler)` collecting `Body.BatchRequest` bodies via `worker.use(http.post('/service/admin/soap/BatchRequest', …))`, responding `{ Body: { BatchResponse: handler(body) } }`.
  - `closes the selected resources and undoes to their previous status` → fixtures: res-1 `active`, res-3 `locked`; tick both; `Close`; poll first batch: `ModifyCalendarResourceRequest` ids `['res-1','res-3']` with status `closed` and `requestId` = id, `onerror: 'continue'`; toast `2 resources closed`; click `Undo`; poll second batch: res-1 → `active`, res-3 → `locked`; end on `Resources restored`.
  - `skips already closed resources` → tick res-1 (active) + res-2 (closed); `Close`; poll batch contains only res-1.
  - `reports partial failures and undoes only the succeeded ones` → response: res-1 ok, res-3 `Fault`; snackbar `1 succeeded, 1 failed`; `Undo` → second batch only res-1.
  - `keeps the selection when every close fails` → all `Fault`; snackbar `Could not close the selected resources`; checkboxes still checked; no `Undo` button.
  - `deletes the selected resources after confirmation` → tick two; `Delete`; confirm dialog `Confirm`; poll `DeleteCalendarResourceRequest` ids; end on `2 resources deleted`.
  - `clears the selection when changing page` → 15 fixtures; tick one; `Next page`; bulk toolbar (`Bulk actions, 1 selected`) gone.
- [ ] **Step 2: Run** the page test file — Expected: new tests FAIL.
- [ ] **Step 3: Implement** the hook (split into module-level helpers to keep complexity ≤ 15) and wire it.
- [ ] **Step 4: Run** the page test file — Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin-ui-domains): bulk close and delete for resources (CO-5100)`

---

### Task 7: Whole-branch verification

- [ ] **Step 1:** `pnpm --filter @zextras/admin-ui-domains type-check` and `pnpm --filter @zextras/ui-shared type-check` — Expected: no errors.
- [ ] **Step 2:** `pnpm --filter @zextras/admin-ui-domains lint` and `pnpm --filter @zextras/ui-shared lint` — Expected: no errors.
- [ ] **Step 3:** `pnpm vitest run apps/admin-ui-domains packages/ui-shared apps/admin-ui-cos` — Expected: all pass (Task 1 touched helpers they share).
- [ ] **Step 4:** Run the resources browser file 3× to check for flakes: `for i in 1 2 3; do pnpm vitest run apps/admin-ui-domains/src/views/manage/resources; done` — Expected: green every run.
- [ ] **Step 5:** Manual check at `https://localhost:6071/carbonioAdmin/manage/domains/<id>/resources`: filters, search with `*`, row menu, bulk Close → Undo, bulk Delete.
