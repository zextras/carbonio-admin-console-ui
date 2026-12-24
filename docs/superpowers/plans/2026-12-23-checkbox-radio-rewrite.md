# Checkbox and Radio rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline in the executing session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite `Checkbox`, `Radio` and `RadioGroup` in place as single native-input components and migrate every consumer, with no adapter layer and no feature flag.

**Architecture:** Each public component renders a native `<input>` plus an `aria-hidden` SVG inside a shared "selection row" layout (`selection-row.module.css`). `RadioGroup` is a `<fieldset>` that hands `name`/`value`/`disabled`/`onChange` to its `Radio` children through React context. Consumers move to the native props (`checked`, `onChange(event)`).

**Tech Stack:** React 19 (React Compiler), TypeScript, CSS modules, Vitest browser mode (Playwright) and jsdom.

**Spec:** `docs/superpowers/specs/2026-12-23-checkbox-radio-rewrite-design.md`

## Global Constraints

- Rewrite in place: same names, same file paths, same `packages/ui-components/src/index.ts` exports. No `Plain*` components, no adapter.
- Removed props: `iconColor`, `size`, `iconSize`, `padding`, boolean `value` (Checkbox), `inputRef` (Radio), Container passthrough, `data-testid="checkbox"`.
- No feature flag.
- No JS re-implementation of native keyboard behaviour (no Enter toggle, no manual arrow keys, no `tabIndex` hacks).
- No `role` on elements with native equivalents (lint `local/prefer-tag-over-role`).
- Keep `useCheckbox` (used by `IconCheckbox`). `Switch`, `plain-switch`, `IconCheckbox` untouched.
- Functional, immutable code; `const` only; named arrow components; no `useMemo`/`useCallback`; no `eslint-disable`; SPDX header; `Array<T>`; no new `Container`/`Row`/`Padding` (migrate them out of touched JSX where cheap).
- Browser tests: user-facing locators only (no `getByTestId` except icon fallbacks), `expect.poll` for interceptors, Save tests end on post-save signal. Run with `testTimeout: 10_000`.
- Storage "Volume Type" radios can no longer be cleared by clicking again (spec decision (a)).
- Table selection checkboxes are always in the Tab order and become visible on hover **or** focus.

## Review Focus

1. Two `RadioGroup`s on one page must not share a native `name`. If they did, picking in one would clear the other. Covered by a test in Task 2.
2. A controlled `Checkbox` whose parent ignores `onChange` must stay unchanged: native `checked` stays bound to the prop. Covered in Task 1.
3. A `RadioGroup` whose `value` matches no radio shows nothing selected and still lets Tab enter the group. Covered in Task 2.
4. Clicking a table row's checkbox must not also fire `row.onClick` (the click-guard ref now targets a wrapper around the input). Covered in Task 3.
5. A group-level `disabled` on `RadioGroup` disables every radio, even radios without their own `disabled`. Covered in Task 2.

---

### Task 1: Checkbox

**Files:**
- Create: `packages/ui-components/src/components/inputs/selection-row.module.css`. Copy it from `git show origin/CO-4553-migrate-checkbox-and-radio-to-accessible-components:packages/ui-components/src/components/inputs/selection-row.module.css`.
- Replace: `packages/ui-components/src/components/inputs/Checkbox.module.css` with the old branch's `plain-checkbox.module.css` rules (`.box`, `.check`, states, forced-colors, reduced-motion).
- Replace: `packages/ui-components/src/components/inputs/Checkbox.tsx`
- Test: `packages/ui-components/src/components/inputs/tests/checkbox.browser.test.tsx` (new)

**Interfaces:**
- Produces:
  ```ts
  export type CheckboxProps = Omit<React.ComponentPropsWithRef<'input'>, 'type' | 'id'> & {
    label?: React.ReactNode;
    description?: React.ReactNode;
  };
  export const Checkbox: (props: CheckboxProps) => React.JSX.Element;
  ```
  `className`/`style` → root `div`; `ref` and all other props → `<input>`; root has `data-disabled` when disabled. Root structure as in the spec ("Markup and styles").

- [ ] **Step 1: Write the browser tests.** Port the cases from the old branch's `plain-checkbox.browser.test.tsx` and `checkbox.browser.test.tsx` that apply, retargeted at `Checkbox`. Must include:
  - `getByRole('checkbox', { name: 'Accept' })` exists for `label="Accept"`; clicking the label toggles it (uncontrolled `defaultChecked={false}` → checked).
  - `description="Extra"` → `toHaveAccessibleDescription('Extra')`; clicking the description does **not** toggle.
  - Caller `aria-describedby="x"` is merged: attribute contains both `x` and the description id.
  - Space toggles a focused checkbox; Enter does **not** toggle.
  - Controlled `checked={false}` with an `onChange` spy that ignores the value: after a click, the spy is called once with `event.target.checked === true`, and the checkbox is still `not.toBeChecked()` (Review Focus 2).
  - `disabled`: click does nothing, `toBeDisabled()`.
  - `ref` receives the `HTMLInputElement`; `className` lands on the root (`input.closest('.custom')` not null).
  - No label → `aria-label="Select row"` gives accessible name.
- [ ] **Step 2: Run and confirm the tests fail.** `pnpm vitest run packages/ui-components/src/components/inputs/tests/checkbox.browser.test.tsx`. Expected: FAIL (no native checkbox role).
- [ ] **Step 3: Implement `Checkbox`.** Use `useId` for the input and description ids and `clsx` for `aria-describedby`. Render the text wrapper only when `label` or `description` is set.
- [ ] **Step 4: Run the tests and confirm they pass.** Same command. Expected: PASS.
- [ ] **Step 5: Commit.** Commit together with Task 3, since the factories won't type-check until they're migrated. Use `pnpm type-check --filter ui-components` only as a sanity check here.

### Task 2: Radio and RadioGroup

**Files:**
- Replace: `packages/ui-components/src/components/inputs/Radio.tsx`, `Radio.module.css` (old branch `plain-radio.module.css` minus `.group`/`.legend`)
- Replace: `packages/ui-components/src/components/inputs/RadioGroup.tsx`, `RadioGroup.module.css` (`.group`, `.legend` from old branch; keep the fieldset reset)
- Create: `packages/ui-components/src/components/inputs/radio-group-context.ts`
- Delete: `packages/ui-components/src/components/inputs/tests/radio.test.tsx` (old API)
- Test: `packages/ui-components/src/components/inputs/tests/radio.browser.test.tsx`, `radio-group.browser.test.tsx` (new)

**Interfaces:**
- Produces:
  ```ts
  // radio-group-context.ts
  export type RadioGroupContextValue = {
    readonly name: string;
    readonly value: string | undefined;
    readonly disabled: boolean;
    readonly onChange: (value: string) => void;
  };
  export const RadioGroupContext: React.Context<RadioGroupContextValue | null>;

  // Radio.tsx
  export type RadioProps = Omit<React.ComponentPropsWithRef<'input'>, 'type' | 'id' | 'value'> & {
    value: string;
    label?: React.ReactNode;
    description?: React.ReactNode;
  };
  export const Radio: (props: RadioProps) => React.JSX.Element;

  // RadioGroup.tsx
  export type RadioGroupProps<T extends string = string> = Omit<React.ComponentPropsWithRef<'fieldset'>, 'onChange'> & {
    value: T | undefined;
    onChange: (value: T) => void;
    legend?: React.ReactNode;
    name?: string;
    disabled?: boolean;
  };
  export const RadioGroup: <T extends string = string>(props: RadioGroupProps<T>) => React.JSX.Element;
  ```
  Inside a group, `Radio` uses `name = group.name`, `checked = group.value === value`, `disabled = disabled || group.disabled`, and `onChange` calls the caller's `onChange(event)` and then `group.onChange(value)`. Outside a group it passes `name`/`checked`/`defaultChecked`/`onChange` straight to the input. `index.ts` keeps `export { Radio, type RadioProps }` and `export { RadioGroup, type RadioGroupProps }`.

- [ ] **Step 1: Write the browser tests.** Port the cases from the old branch's `plain-radio*.browser.test.tsx` and `radio-group.browser.test.tsx`. Must include:
  - The label associates with the input; the description is exposed as the accessible description.
  - A `RadioGroup` with `legend="Edition"` has role `group` named "Edition", and its radios share one `name`.
  - Controlled group: clicking "B" calls `onChange('B')`. With a parent that stores the value, ArrowDown from the checked radio moves selection and focus to the next radio.
  - Tab from a button before the group lands on the checked radio, and the next Tab leaves the group.
  - `value` matching no radio: none checked, and Tab still focuses a radio in the group (Review Focus 3).
  - Two sibling groups: selecting in group 2 leaves group 1's selection checked (Review Focus 1).
  - `RadioGroup disabled`: every radio `toBeDisabled()` (Review Focus 5). A single `Radio disabled` inside an enabled group is disabled and its siblings are not.
  - Clicking the already-checked radio does not call the group's `onChange` again (native: no change event).
  - A standalone `Radio` (no group) with `defaultChecked` is checked.
- [ ] **Step 2: Run and confirm the tests fail.** `pnpm vitest run packages/ui-components/src/components/inputs/tests/radio.browser.test.tsx packages/ui-components/src/components/inputs/tests/radio-group.browser.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement the context, `Radio` and `RadioGroup`, and delete `radio.test.tsx`.** `RadioGroup` generates its name with `useId` when `name` is omitted. It casts `onChange` once at the context boundary (`(v: string) => onChange(v as T)`).
- [ ] **Step 4: Run the tests and confirm they pass.** Same command. Expected: PASS.
- [ ] **Step 5: Commit.** Commit together with Task 1 and Task 3 as `feat: rewrite checkbox and radio on native inputs`.

### Task 3: Table selection checkboxes

**Files:**
- Modify: `packages/ui-components/src/components/display/default-row-factory.tsx`, `display/default-header-factory.tsx`, `display/Table.module.css`
- Modify: `packages/ui-components/src/components/custom/clickable-row-factory.tsx` (+ `.module.css`), `custom/hoverable-row-factory.tsx` (+ `.module.css`), `custom/custom-table-header-factory.tsx`
- Test: `display/tests/Table.test.tsx`, `custom/tests/clickable-row-factory.test.tsx`, `custom/tests/hoverable-row-factory.test.tsx`, `custom/tests/custom-table-header-factory.test.tsx`, new `custom/tests/hoverable-row-factory.browser.test.tsx`, new `custom/tests/clickable-row-factory.browser.test.tsx`

**Interfaces:**
- Consumes: `Checkbox`/`CheckboxProps` from Task 1.
- Produces: `CheckboxComponent?: React.ComponentType<CheckboxProps>` on the clickable and hoverable factories (retyped; no app passes it).

The approach follows the old branch's diff (`git diff main...origin/CO-4553-migrate-checkbox-and-radio-to-accessible-components -- packages/ui-components/src/components/custom packages/ui-components/src/components/display`):
- The checkbox is always rendered when `showCheckbox`. It's wrapped in a `span` that is visually hidden but focusable (`revealOnFocus`, or `Table.module.css` `.checkbox` with clip-path) until hover, focus or `show`.
- Row `onBlur` hides only when `relatedTarget` is outside the row.
- `checked={selected}` and `onChange={_onChange}`.
- Header checkbox: `aria-label={t('label.select_all_rows', 'Select all rows')}`. Row checkbox: `aria-label={t('label.select_row', 'Select row {{index}}', { index })}` (default factory) and the existing ``Select row ${index}`` (custom factories).
- The click-guard `ckbRef` (`useRef<HTMLSpanElement>`) sits on the wrapping `span`, not on the input.

- [ ] **Step 1: Update the jsdom tests to role locators.** Use the old branch's versions of `Table.test.tsx`, `clickable-row-factory.test.tsx`, `hoverable-row-factory.test.tsx` and `custom-table-header-factory.test.tsx`. Add to `clickable-row-factory.test.tsx`: `it('does not call row.onClick when the checkbox is clicked')`. Render with `showCheckbox`, `selected`, a `row.onClick` spy and `row.clickable: false`, click `getByRole('checkbox')`, then expect `row.onClick` not called and `onChange` called with the row id (Review Focus 4).
- [ ] **Step 2: Add browser tests.** Bring in the old branch's `hoverable-row-factory.browser.test.tsx` (Tab reaches the checkbox before any hover, Space selects, the index shows while not focused). Add a `clickable-row-factory.browser.test.tsx` with the same first two cases.
- [ ] **Step 3: Run and confirm the tests fail.** `pnpm vitest run packages/ui-components/src/components/custom packages/ui-components/src/components/display/tests/Table.test.tsx`. Expected: FAIL.
- [ ] **Step 4: Migrate the five factories and the CSS** as described above.
- [ ] **Step 5: Run the tests, type-check and lint.** Run the command from Step 3, then `pnpm --filter @zextras/ui-components type-check` (or the package's script), then `pnpm lint` on `packages/ui-components`. Expected: all pass. Also run the data-table tests (`packages/ui-components/src/components/display/data-table`) to confirm nothing else broke.
- [ ] **Step 6: Commit Tasks 1–3.**
  ```bash
  git add packages/ui-components
  git commit -m "feat: rewrite checkbox and radio on native inputs"
  ```
  Then commit the table part separately if it's staged apart: `feat: keyboard reachable table selection checkboxes`.

### Task 4: cos

**Files:** `apps/admin-ui-cos/src/views/cos/advanced/quota-notification/cos-quota-notification.tsx`, `create-new-cos/fields/edition-field.tsx` (+ `create-new-cos/parts/steps.module.css` if it styled the old radios); tests `create-new-cos/tests/create-new-cos.browser.test.tsx`, `advanced/tests/cos-quota-notification.browser.test.tsx`.

- [ ] **Step 1: Update or add test assertions.** Use role locators (`getByRole('radio', { name })`, `getByRole('checkbox', { name })`). Add one keyboard case for the edition `RadioGroup`: ArrowDown changes the selected edition.
- [ ] **Step 2: Migrate the call sites** using the spec's translation rules.
- [ ] **Step 3: Run the tests.** `pnpm vitest run apps/admin-ui-cos/src/views/cos`. Expected: PASS. Then `pnpm --filter admin-ui-cos type-check`.
- [ ] **Step 4: Commit.** `feat: checkbox and radio migration on cos`.

### Task 5: domains

**Files:** the 8 domains files listed in the spec. Tests: `edit-account/tests/{edit-account-quota-notification,delegates-section,add-delegate-sections}.browser.test.tsx`, `manage/address-book/tests/add-address-book-panel.browser.test.tsx`, `manage/resources/tests/domain-resources.browser.test.tsx`, plus the mailing-list send-as and active-sync tests if they exist.

- [ ] **Step 1: Update test locators to roles.** Keep the old branch's added assertions (`git diff main...origin/... -- apps/admin-ui-domains`) where they still apply, for example the delegates checkbox groups and the address book radios described by their help text.
- [ ] **Step 2: Migrate.**
  - `delegate-setright-section.tsx`: move the per-`Radio` `onClick` into `RadioGroup onChange`.
  - `simplified-rights-actions.tsx`: change `value`/`onClick` to `checked`/`onChange`, keeping the read/read-write and send/send-on-behalf exclusivity logic.
  - `permission-level-radio-group.tsx` / `edit-permission-modal.tsx`: drop `changed &&` guards that are no longer needed (`onChange` now always gets a string), and move margins to Tailwind.
- [ ] **Step 3: Run the tests.** `pnpm vitest run apps/admin-ui-domains/src/views/edit-account apps/admin-ui-domains/src/views/manage`. Expected: PASS. Then `pnpm --filter admin-ui-domains type-check`.
- [ ] **Step 4: Commit.** `feat: checkbox and radio migration on domains`.

### Task 6: mta

**Files:** `apps/admin-ui-mta/src/views/mta/mta-advanced/sections/mail-message-size-section.tsx`; tests `mta-advanced/MTA-advanced.browser.test.tsx`, `stats/tests/mta-stats-mail.browser.test.tsx` (only locator updates if it hits table checkboxes).

- [ ] **Step 1: Update locators.**
- [ ] **Step 2: Migrate.** Replace per-radio `onClick` with `RadioGroup onChange={(v) => limitField.handleChange(v === 'true')}` (or the field's actual type).
- [ ] **Step 3: Run the tests.** `pnpm vitest run apps/admin-ui-mta/src/views/mta`. Expected: PASS. Then type-check mta.
- [ ] **Step 4: Commit.** `feat: checkbox and radio migration on mta`.

### Task 7: storage

**Files:** the 6 storage files in the spec; tests `advanced-mailstores-config.browser.test.tsx`, `mailstores-create.browser.test.tsx`, `hsm-policy-settings.browser.test.tsx`, `s3-connectors/tests/*.browser.test.tsx`, plus the verify-volume-changes modal test if it exists.

- [ ] **Step 1: Rewrite the volume-type test.** In `advanced-mailstores-config.browser.test.tsx`, rename "should toggle Primary radio off when clicked twice (volumeMain back to 0)" to `it('should keep Primary selected when clicked twice')`. Click Primary twice, then expect `getByRole('radio', { name: 'Primary' })` `toBeChecked()`, and expect the setter last called with the Primary value (not `0`). Update the other locators to roles.
- [ ] **Step 2: Migrate.**
  - Volume Type radios become a `RadioGroup` whose value is the string form of `volumeMain`, with `undefined` when it is `0`.
  - The HSM "All/Message/Document/Event/Contact" checkboxes move to `checked` + `onChange(e => …e.target.checked)`.
  - The confirm checkboxes in the modals do the same.
- [ ] **Step 3: Run the tests.** `pnpm vitest run apps/admin-ui-storage/src/views`. Expected: PASS. Then type-check storage.
- [ ] **Step 4: Commit.** `feat: checkbox and radio migration on storage`.

### Task 8: Whole-repo verification

- [ ] **Step 1: Check for leftovers.** Run `grep -rnE "iconColor=|<(Checkbox|Radio|RadioGroup)[^>]*\b(size|padding|inputRef)=" apps packages --include=*.tsx | grep -v node_modules` and confirm no usages of `Checkbox`/`Radio` remain with removed props (other components' `iconColor` is fine). Run `grep -rn "TestId('checkbox')" apps packages` and confirm there are none.
- [ ] **Step 2: Type-check and lint.** `pnpm type-lint`. Expected: exit 0.
- [ ] **Step 3: Run all tests.** `pnpm test`. Expected: exit 0. Investigate any failure; don't skip it.
- [ ] **Step 4: Commit any fixes.** Message: `fix: …` describing each one.
