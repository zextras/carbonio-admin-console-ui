# Checkbox and Radio rewrite — design

Ticket: [CO-4553](https://zextras.atlassian.net/browse/CO-4553) · Branch: `CO-4553-checkbox-and-radio-accessibility`

## Intent

The Admin UI's `Checkbox`, `Radio` and `RadioGroup` (`packages/ui-components/src/components/inputs/`)
are inconsistent and fail WCAG 2.2 AA. Examples: `Checkbox` is a focusable `<div>` with an icon
and no native input; its `<label>` points at nothing; `Radio` toggles state in `onClick` and
ignores `onChange`. The goal is one checkbox and one radio, both accessible and both
matching Figma section "09 · Input — selection row" (20px control, Text/M title, Text/S
description). They should behave the same with mouse, keyboard and screen reader in every
module.

## Decisions already made

- **Rewrite in place, no wrapper.** `Checkbox`, `Radio` and `RadioGroup` keep their names, file
  paths and `index.ts` exports. Each becomes **one** component written directly on a native
  `<input>`. There is no `Plain*` layer underneath and no compatibility adapter. An earlier
  branch, `CO-4553-migrate-checkbox-and-radio-to-accessible-components`, added
  `PlainCheckbox`/`PlainRadio`/`PlainRadioGroup` and reduced the public components to
  adapters on top of them. That direction is rejected.
- **New API, all call sites migrated in this branch.** The old props are not kept or
  deprecated. They are removed, and every consumer is updated.
- **No feature flag.** The ticket mentions shipping behind the CO-4311 flag, but no such flag
  exists, and a rewrite in place leaves nothing to toggle between. The new controls replace
  the old ones directly. The ticket should be updated to say so.
- **Table selection checkboxes become keyboard reachable.** In all five table factories
  (`display/default-row-factory.tsx`, `display/default-header-factory.tsx`,
  `custom/custom-table-header-factory.tsx`, `custom/clickable-row-factory.tsx`,
  `custom/hoverable-row-factory.tsx`) the checkbox stays in the Tab order even when visually
  hidden, appears on hover **or focus**, and blur/leave handling uses `relatedTarget` so
  moving focus into the checkbox does not hide it. Port the old branch's fix (its
  `Table.module.css`, `clickable-row-factory.module.css`, `hoverable-row-factory.module.css`
  changes and `hoverable-row-factory.browser.test.tsx`).
- **Storage "Volume Type" radios can no longer be cleared** (option (a)). Clicking the
  selected radio again does nothing, as with native radios. Once a type is chosen the admin can switch types
  but not go back to "none" (`volumeMain = 0`, still the initial value). The test
  `advanced-mailstores-config.browser.test.tsx` "should toggle Primary radio off when clicked
  twice" is rewritten to assert that the second click keeps the radio selected.

## Goals

- Native `<input type="checkbox">` / `<input type="radio">`, with focus, Space toggle, arrow-key
  navigation and Tab into/out of a radio group all provided by the browser.
- The visible title is a real `<label htmlFor>`, so clicking it toggles the input. An optional
  description is linked through `aria-describedby` and does not toggle anything.
- States match Figma: default, hover, focus-visible, checked, disabled, checked+disabled.
- Visible keyboard focus ring; 24px hit area around the 20px control (WCAG 2.5.8);
  `forced-colors` and `prefers-reduced-motion` support.
- Every existing usage is migrated, with no visual regression beyond the intended
  Figma alignment.

## Non-goals

- `Switch` / `plain-switch.tsx` (it already uses the wrapper pattern; leave it alone).
- `IconCheckbox` and the `useCheckbox` hook. `IconCheckbox` still uses `useCheckbox`, so
  **keep the hook**.
- Indeterminate checkbox state (no current consumer).
- Uncontrolled `RadioGroup` (every call site is controlled).

## Anti-goals

- Any adapter or translation layer between the public component and the native input.
- Re-implementing native keyboard behaviour in JS (e.g. Enter toggling a checkbox, manual
  arrow-key handling, `tabIndex` juggling).
- `role="radiogroup"` / `role="checkbox"` on non-native elements (blocked by lint rule
  `local/prefer-tag-over-role`, S6819).
- Keeping `iconColor`/`size`/`padding` "temporarily" for compatibility.

## API

### `Checkbox`

```ts
type CheckboxProps = Omit<React.ComponentPropsWithRef<'input'>, 'type' | 'id'> & {
  /** Visible title rendered as <label htmlFor>. Without it the caller must pass aria-label. */
  label?: React.ReactNode;
  /** Secondary text under the title, linked via aria-describedby. Not clickable. */
  description?: React.ReactNode;
};
```

- `ref` goes to the `<input>` (React 19 ref-as-prop).
- `className` and `style` are applied to the **row root**. Every other prop (`checked`,
  `defaultChecked`, `disabled`, `name`, `value`, `onChange`, `onClick`, `aria-*`, `data-*`, …)
  goes to the `<input>`.
- Controlled via `checked` + `onChange(event)` or uncontrolled via `defaultChecked`, using the
  native semantics.
- A caller's `aria-describedby` is merged with the description id.
- Root gets `data-disabled` when disabled (used by CSS for label/description colour and cursor).

### `Radio`

Same shape as `Checkbox` (`type: 'radio'`). Inside a `RadioGroup` it reads `name`, `checked`
(`group.value === value`) and `disabled` (own `disabled || group.disabled`) from context. When it
changes, it calls the caller's `onChange` and then `group.onChange(value)`. Outside a group it
is a plain native radio. `label` accepts any `ReactNode`, because the delegates section passes
rich labels (`sendingOptionLabel`).

### `RadioGroup`

```ts
type RadioGroupProps<T extends string = string> = Omit<
  React.ComponentPropsWithRef<'fieldset'>,
  'onChange'
> & {
  value: T | undefined;
  onChange: (value: T) => void;
  /** Visible group title, rendered as <legend>. Without it pass aria-label / aria-labelledby. */
  legend?: React.ReactNode;
  /** Shared native name for the radios; generated with useId when omitted. */
  name?: string;
  disabled?: boolean;
};
```

- Renders a `<fieldset>` (UA `margin`/`padding`/`border`/`min-width` reset) with an optional
  `<legend>`, and provides `{ name, value, disabled, onChange }` through a context defined in
  `Radio.tsx` (or a small `radio-group-context.ts`).
- Children are arbitrary nodes. No `cloneElement`, so radios can be wrapped in layout or
  tooltips.
- Values are strings, matching native `input.value`. Call sites currently using
  non-string values (e.g. mta's `limitField.state.value.toString()`) convert at the edge.

### Removed props (all three)

`iconColor`, `size`, `iconSize`, `padding`, boolean `value` (Checkbox), `onClick(Event)` with
the old semantics, `inputRef` (Radio: use `ref`), the `Container` passthrough props, and the
hard-coded `data-testid="checkbox"`.

## Markup and styles (reuse from the old branch)

Take these from `origin/CO-4553-migrate-checkbox-and-radio-to-accessible-components` as they are:

- `selection-row.module.css`: shared row layout, 20px control, invisible input with a 24px hit
  area, focus ring on `.input:focus-visible + .icon`, text/description typography, disabled
  colours, forced-colors.
- Checkbox SVG (`rect` box + `path` check, `viewBox="0 0 20 20"`) and `plain-checkbox.module.css`
  rules. Put them in `Checkbox.module.css`, replacing the current file.
- Radio SVG (`ring` + `dot` circles) and `plain-radio.module.css` rules. Put them in
  `Radio.module.css`, replacing the current file. The `.group`/`.legend` rules go to
  `RadioGroup.module.css`.
- Row structure: `div.root > span.control > (input + svg[aria-hidden]) , span.text > (label, span#description)`.
  Render the text wrapper only when `label` or `description` is present.

The tests from that branch (`plain-checkbox`, `plain-radio`, `plain-radio-group`, `checkbox`,
`radio-group` browser tests) are the starting point for the new
`checkbox.browser.test.tsx`, `radio.browser.test.tsx` and `radio-group.browser.test.tsx`. Retarget
them at the public components and drop the cases that cover adapter behaviour (Enter toggle,
`padding`, boolean `value`).

## Call-site migration

| Area | Files |
| --- | --- |
| ui-components tables | `display/default-row-factory.tsx`, `display/default-header-factory.tsx`, `custom/custom-table-header-factory.tsx`, `custom/clickable-row-factory.tsx`, `custom/hoverable-row-factory.tsx` |
| cos | `advanced/quota-notification/cos-quota-notification.tsx`, `create-new-cos/fields/edition-field.tsx` |
| domains | `edit-account/add-delegate-section/delegate-setright-section.tsx`, `edit-account/delegates-section/simplified-rights-actions.tsx`, `edit-account/general-section/quota-notification/account-quota-notification.tsx`, `manage/active-sync/active-device-confirmation.tsx`, `manage/address-book/add-address-book-panel.tsx`, `manage/address-book/address-book-detail-panel.tsx`, `manage/mailing-list/edit-distribution-list/send-as-tab/edit-permission-modal.tsx`, `.../send-as-tab/permission-level-radio-group.tsx` |
| mta | `mta-advanced/sections/mail-message-size-section.tsx` |
| storage | `data-volumes/create-volume/advanced-create-volume/advanced-mailstores-config.tsx`, `data-volumes/create-volume/mailstores-create.tsx`, `data-volumes/modify-volume/verify-volume-changes-modal.tsx`, `hsm/create-hsm-policy/hsm-policy-settings.tsx`, `hsm/edit-hsm-policy/edit-hsm-policy-detail-section.tsx`, `s3-connectors/verify-changes-modal.tsx` |

Translation rules:

- `value={x}` + `onClick={() => …}` on Checkbox → `checked={x}` + `onChange={(e) => … e.target.checked}`.
  Several handlers compute `!x` themselves. Use `e.target.checked` instead.
- `RadioGroup` without `onChange`, driven by per-`Radio` `onClick` (delegates, mta) → move
  the logic into `RadioGroup onChange`.
- `padding` / `style` margins → Tailwind spacing class or parent layout (`gap`).
- `iconColor="primary"` / `size="small"` → delete (the control is always 20px, and checked is
  always primary).
- Table selection checkboxes have no visible label, so they need an `aria-label` (e.g. "Select
  row" / "Select all", i18n via the table's existing translation mechanism or a prop). The row
  factory's `ckbRef`, used to tell a checkbox click apart from a row click, now points at
  the `<input>`. Make sure the row click handler still ignores clicks on it. The show-on-hover
  behaviour (`styles.checkbox` / `styles.show`) stays.
- Tests that used `getByTestId('checkbox')` or clicked the icon (about 30 occurrences) switch to
  `getByRole('checkbox', { name })` / `getByRole('radio', { name })`.

## Constraints

- Repo AGENTS.md rules apply: functional and immutable code, named arrow-function components, no
  `useMemo`/`useCallback`, no deprecated `Container`/`Row`/`Padding` in touched files, no
  `eslint-disable`, SPDX headers, `Array<T>`, and Sonar rules (S6819, S6759, S3776, …).
- Browser tests follow `docs/browser-test-conventions.md`. Visual screenshot baselines that
  change because of the new look are updated intentionally, not ignored.
- `pnpm type-lint` and the affected apps' tests must pass.

## Left to the builder

- Commit granularity (suggested: components + their tests first, then one commit per app, then
  tables).
- Exact Tailwind/CSS replacements for removed `padding` at each call site.
- Whether the group context lives in `Radio.tsx` or its own file.
