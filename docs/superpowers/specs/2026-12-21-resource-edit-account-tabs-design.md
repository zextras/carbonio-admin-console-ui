# Resource editor → account-style tabbed modal

Approved 2026-12-21. Related: CO-5100 (Resources list on DataTable).

## Intent

In Carbonio a calendar resource is an account. Today a resource opens in a bespoke side panel
(`apps/admin-ui-domains/src/views/manage/resources/resource-edit-detail-view.tsx`, one long form).
Accounts open in a tabbed editor (`views/edit-account/edit-account.tsx` +
`account-form-provider.tsx`) inside a centered `ModalOverlay`. Resources get the same editor so
admins manage them with the same layout and capabilities.

## Product owner's decisions

- Open the resource editor in `ModalOverlay` like accounts (row click and "Edit resource" row action
  in `views/manage/resources/domain-resources.tsx`); the side panel is removed.
- Tabs: GENERAL, PROFILE, CONFIGURATION, ADMINISTRATION, DELEGATES (advanced mode) — as accounts.
  **USER PREFERENCES and SECURITY are omitted for resources** (unchanged for accounts).
- All other tabs and functions are carried over.
- Resource-specific fields live in GENERAL: Type (`zimbraCalResType` Location/Equipment),
  scheduling policy (`zimbraCalResAutoAcceptDecline` + `zimbraCalResAutoDeclineIfBusy`, 4 policies),
  auto-refuse recurring (`zimbraCalResAutoDeclineRecurring`), max conflicts / % max conflicts
  (`zimbraCalResMaxNumConflictsAllowed` / `zimbraCalResMaxPercentConflictsAllowed`).
- "Send invites to" (`zimbraPrefCalendarForwardInvitesTo`) is edited only in CONFIGURATION
  (existing chip input under Forwarding); the resource-specific list leaves the editor.
- Server-call verification against the live server `https://localhost:6071/carbonioAdmin`.

## Designer's calls (shown to the product owner)

- **Implementation:** the account editor and form provider get a resource mode
  (`kind: 'account' | 'resource'`); account behaviour is unchanged.
- **GENERAL in resource mode:** a "Resource" block near the top with the fields above plus read-only
  Server (`zimbraMailHost`), ID, Creation date. Identity: Display Name is the resource name; Email
  is the account User + Domain control (domain move closes the editor, as for accounts); aliases
  kept; first/middle/last name row, account user-type value and OTP count hidden; no "Surname is
  required" check. Quota (bar, display, notification) and sessions hidden. Description and Notes
  stay separate fields.
- **Header:** resource name; Save/Cancel when dirty; else Login as + Delete; Close with
  unsaved-changes modal. Delete always opens `ResourceDeleteDialog` (close-instead option).
- **Server calls:** until verified, resource mode saves attributes with ModifyCalendarResource,
  renames with RenameCalendarResource, uses grant target type `calresource`; data loads through
  GetAccount. Resource mode skips loads only used by omitted/hidden parts (OTP, credentials,
  signatures, sessions, quota, quota notification).
- After save/delete the resource list refreshes.

## Non-goals

- No behaviour change in the account editor for accounts.
- No change to the create-resource wizard (it keeps its own `SendInviteAccounts` usage).
