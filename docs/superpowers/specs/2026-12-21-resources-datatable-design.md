# Domain Resources list → DataTable (CO-5100)

Jira: CO-5100 (blocks epic CO-3870, relates to CO-4977). Approved 2026-12-21.

## Intent

Domains → Manage → Resources (`apps/admin-ui-domains/src/views/manage/resources/domain-resources.tsx`)
is the last Manage tab on the legacy `Table`. Rebuild it on the new DataTable
(`packages/ui-components/src/components/display/data-table/`) so Accounts, Mailing Lists and
Resources behave the same, and add resource-specific tools. The same change closes CO-4977.

## Goals

1. **Parity with Mailing Lists** (`views/manage/mailing-list/domain-mailing-list.tsx` is the
   structural template): `DataTableRoot` with manual sort/paging/filter, `useServerTableState`
   (resetKey `domainId`, page size `RECORD_DISPLAY_LIMIT`, initial sort `displayName` asc),
   `persistenceKey="admin.domains.resources"`; toolbar with debounced (700 ms) `DataTableSearch`,
   `DataTableFilters` + `DataTableFilterChips`, `DataTableCustomize`; `DataTableLiveRegion`;
   loading / empty / error states with Retry via `resolveTableStatus`; `useQueryErrorSnackbar`;
   `DataTablePagination` / `DataTableTableFooter`. Header: title "Resources", unfiltered total
   count subtitle, labeled "Create resource" button (disabled until the domain is loaded).
   Empty state keeps `label.this_list_is_empty` + `label.create_resource_msg`.
2. **Columns:** Resource (`displayName`, sortable, primary), Email (`name`, sortable, copyable),
   Type (`zimbraCalResType` → Location / Equipment), Status (`StatusBadge` +
   `getAccountStatusBadgeTone`), Last Access (`yy/MM/dd | HH:mm`, 24h — fixes `hh`;
   "Never logged In" when absent), Description.
3. **Filters:** Status (Active / Closed → `zimbraAccountStatus`), Type (Location / Equipment →
   `zimbraCalResType`), both enum filters with chips.
4. **Row actions** (menu): "Edit resource" opens `ResourceEditDetailView` (also on row click;
   the 300 ms click timer is removed). "Delete resource" (danger) opens the existing
   `ResourceDeleteDialog` (close-or-delete choice).
5. **Bulk** (first consumer of `DataTableBulkBar`): checkbox selection of ticked rows only (no
   "select all matching").
   - **Close:** skips already-closed rows; one BatchRequest of `ModifyCalendarResourceRequest`
     with `requestId` per resource; Undo restores each successfully closed resource's previous
     `zimbraAccountStatus`.
   - **Delete:** danger + confirm; one BatchRequest of `DeleteCalendarResourceRequest`; no undo.
   - Partial failure: resolve, snackbar with succeeded / failed counts, selection clears, undo
     covers only succeeded resources. Total failure: reject so the bulk bar keeps the selection;
     no undo.
6. **CO-4977 fixes:** system resources never leak into search/filter results (the exclusion
   must be AND-ed with the query, not appended); LDAP special characters in search are escaped
   (shared `buildSearchFilterQuery`, also used by Accounts, Mailing Lists, Global Domains, CoS);
   changing search / filters / sort / page size returns to page 1 (`useServerTableState`).
7. **Tests:** rewrite `domain-resources.browser.test.tsx` per `docs/browser-test-conventions.md`
   and the AGENTS.md flaky-test rules.

## Non-goals

- No changes to the create wizard or edit view contents.
- No changes to the shared DataTable component unless a bug blocks this work.

## Builder's calls (made during design)

- `ResourceDeleteDialog` is restyled off `Container`/`Row`/`Padding`, same texts.
- Selection clears on page change (selection is per page, keeps bulk scope = visible ticks).
- New i18n keys and file split are the builder's.
