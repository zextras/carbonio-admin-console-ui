# Checkbox/Radio accessibility gaps: implementation plan and change tracker

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline in the executing session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the 8 accessibility gaps left by the checkbox/radio rewrite on branch `CO-4553-checkbox-and-radio-accessibility`, in the same PR.

**Architecture:** Fixes go in the shared components (`Checkbox`, `Radio`, `RadioGroup`, the 5 table factories) so the ~41 tables and all migrated screens benefit without call-site edits. The exceptions are the delegates rights (checkboxes → radios) and the axe assertions added to each migrated screen's test.

**Tech Stack:** React 19 (React Compiler), TypeScript, CSS modules, Vitest browser mode (Playwright/Chromium), MSW, axe-core 4.14.

**Spec:** this file's "Gaps and decisions" section, plus `docs/superpowers/specs/2026-12-23-checkbox-radio-rewrite-design.md`.

## Gaps and decisions

| # | Gap | Decision |
|---|-----|----------|
| 1 | `clickable-row-factory.tsx:181` and `hoverable-row-factory.tsx:175` hard-code the English `Select row ${index}` | Removed by gap 3. The fallback name goes through `t()` |
| 2 | New i18n keys aren't in `carbonio-admin-manage-ui-i18n` | Use `t(key, englishDefault)` here and list every new key in "Translation keys" below. No external PR |
| 3 | "Select row 3" doesn't say which row | Default: `aria-labelledby` → id of the row's first `<td>`. An optional `label?: string` on the row types overrides it via `aria-label`. With no columns, fall back to `t('label.select_row', 'Select row')` |
| 4 | "Select all" has no partial state | `Checkbox` gets `indeterminate?: boolean`. Headers pass `indeterminate={selectionMode && !allSelected}` |
| 5 | Delegate rights are mutually exclusive checkboxes | Two `RadioGroup`s (Read options, Send options), each with None / A / B, None by default; the value maps back to the 4 booleans of `SimplifiedRightsChecks` |
| 6 | Nothing enforces an accessible name | Type-level: the `Checkbox`/`Radio` props require `label` or `aria-label` or `aria-labelledby`; `RadioGroup` requires `legend` or `aria-label` or `aria-labelledby` |
| 7 | `<tr onClick>` rows can't be used from the keyboard | Clickable rows get `tabIndex={0}`; Enter/Space on the row itself runs the click handler; selected clickable rows get `aria-current="true"`; a visible `:focus-visible` outline. Only in the 3 row factories |
| 8 | No automated a11y checks | `axe-core` dev dependency plus the `expectNoA11yViolations()` helper in test-utils, used in component, table and migrated-screen tests. Manual screen-reader checklist at the end |

## Global Constraints

- Repo `AGENTS.md`: functional and immutable code (no `let`, `push`, in-place mutation); named arrow-function components; no `useMemo`/`useCallback`; no `eslint-disable`; SPDX header; `Array<T>`; Sonar rules S6819, S6759, S3776, S7735.
- Code moved or touched must be rewritten functionally. This includes `getTableRowClassNames` in both custom factories (`classNames.push` → `clsx`).
- Browser tests follow `docs/browser-test-conventions.md`: `getByRole`/`getByLabelText`, never `getByTestId`; poll intercepted requests; Save tests end on the snackbar.
- `DataTable` (`display/data-table/`) and its `SelectionCheckbox` are out of scope. Its `'Select row'` names stay.
- Run tests with `testTimeout: 10_000`.
- Final gate: `pnpm type-lint` and the tests of `ui-components`, `test-utils`, `cos`, `domains`, `mta` and `storage` all pass.

## Review Focus

1. **A first cell with no text** (an icon or avatar column). The checkbox name would be empty. Test: a row whose first column is `<span aria-hidden="true" />` plus `label: 'Jane'` → checkbox named `Jane` (Task 4).
2. **Space or Enter pressed on the row checkbox inside a focusable row.** It must toggle only the checkbox, not also fire the row action. Test in Task 5: focus the checkbox, press Space → `onChange` called once, `row.onClick` not called.
3. **Space on a focused row scrolls the page.** The handler must `preventDefault()`. Assert `event.defaultPrevented` through a wrapping `onKeyDown` spy (Task 5).
4. **Indeterminate is a DOM property, not an attribute.** It must update when the prop changes after mount: render `indeterminate`, re-render `false` → no longer partially checked (Task 3).
5. **Delegate "None" after a save.** After a successful add, both groups reset to None and Add is disabled again (Task 6).

---

## Change log (update after each task)

| Task | Gap(s) | Status | Commit | Notes |
|------|--------|--------|--------|-------|
| 0 | — | done | 53dc7174e | tracker added to repo |
| 1 | 8 | done | see `git log` | axe helper `expectNoA11yViolations(context, options?)` in test-utils; 6 axe tests in the checkbox/radio/radio-group suites (74/74 pass). The helper's own test was dropped at the reviewer's request; a throwaway probe confirmed it fails on a nameless checkbox (`label (Form elements must have labels): input`). In the disabled tests, `color-contrast` is off: axe flags the description span of disabled controls, which WCAG 1.4.3 exempts as part of an inactive component. Lockfile: only the `axe-core` importer entry was added (root `turbo: "latest"` would otherwise bump turbo). New test-utils exports need `pnpm exec tsc -p tsconfig.json` in `packages/test-utils` before ui-components type-checks locally (stale `dist-types`, pre-existing project-reference cycle) |
| 2 | 6 | done | see `git log` | `inputs/accessible-name.ts`: `ControlName` / `GroupName` require a visible `label`/`legend` (not `undefined`/`null`/boolean), an `aria-label` or an `aria-labelledby`, built with one distributive type so Sonar sees no duplicated literals. Applied to `CheckboxProps`, `RadioProps`, `RadioGroupProps`. Root `pnpm type-check` 16/16: no existing call site was unnamed. A throwaway probe in the mta app confirmed apps reject `<Checkbox checked onChange={…} />`. 6 compile-time cases (`@ts-expect-error`) and 3 runtime naming tests; 80/80 pass |
| 3 | 4 | done | see `git log` | `Checkbox` `indeterminate?: boolean`, synced to the native property in a layout effect on every render (a click clears it natively), exposed as "mixed"; dash icon with checked-like fill, disabled and forced-colors variants. Both header factories pass `indeterminate={selectionMode && !allSelected}`. The plan's `useCombinedRefs` was replaced by an inner `useRef` plus a callback ref that forwards to the caller's `ref` (`assignRef`): React Compiler rejects mutating the object `useCombinedRefs` returns. The table test selects rows from the keyboard (the hidden row checkbox can't be clicked), and was confirmed to fail without the header change. ui-components suite 1465/1465, root type-check 16/16 |
| 4 | 1, 3 | done | see `git log` | `custom/row-checkbox-name.ts` `rowCheckboxName(row, firstCellId, fallback)`; optional `label` on `TRow` (Table), `ClickableRow`, `TRow` (hoverable). Each factory gives the first data `<td>` a `useId()` id; the checkbox is named by `label`, otherwise by that cell (`aria-labelledby`), otherwise by `t('label.select_row', 'Select row')`. The hard-coded English "Select row N" is gone. `getTableRowClassNames` in both custom factories was rewritten with `clsx` (`selected === true \|\| highlight === true` keeps lint at the HEAD baseline). No app test or e2e spec relied on "Select row N". Suites: ui-components 1474, domains 2259, cos 536, mta 116, storage 562, backup 214, legalhold 88, all passing; root type-check 16/16 |
| 5 | 7 | done | see `git log` | `custom/row-keyboard.ts`: `activateOnEnterOrSpace(handler)` (only for keys pressed on the row itself; Space is prevented) and `clickableRowProps(clickable, selected, onClick)` → `tabIndex={0}`, `onKeyDown`, `aria-current="true"` when selected, nothing for non-clickable rows. Spread into the `<tr>` of the 3 factories, using each factory's existing clickable computation. Inset 2px primary `:focus-visible` outline on clickable rows in the 3 CSS modules. Enter/Space run exactly what a click runs: in `Table` and `HoverableRowFactory`, `row.onClick` only fires in rows with a checkbox, for mouse and keyboard alike (the hoverable test expectation was corrected). Rows with only a `row.onClick` and no `clickable` flag stay unfocusable, as planned; none found in the apps. No test counted Tab stops. Suites: ui-components 1495, domains 2259, cos 536, mta 116, storage 562, backup 214, legalhold 88, dashboard 30, operations 69, all passing; root type-check 16/16 |
| 6 | 5 | done | see `git log` (tests in `b9abc3db1`) | Simplified delegate rights are two `RadioGroup`s (Read options, Send options), each with "None" first and selected by default. Four booleans replaced by `readRight`/`sendRight`; `toSimplifiedRightsChecks` maps them, so the grant batch is unchanged. Both reset to None after a successful add; Add stays disabled while both are None. The options are now stacked, in the same two 50% columns. `Container`/`Row` in the component replaced by divs. The outer "Rights to add" group is kept; e2e looks the rights up as radios (type-checked only, not run: it needs a server). domains suite 2263, root type-check 16/16 |
| 7 | 8 | done | see `git log` | axe checks in the 15 migrated-screen tests and the 3 table tests; no violation in our controls. `expectNoA11yViolations` now also accepts axe's `{ include, exclude }`, used to leave out two known elements. Three axe findings and one keyboard bug in other components are listed under "Out-of-scope findings". The 18 files pass; root type-check 16/16 |
| 8 | 2, 8 | done, manual screen-reader pass open | see `git log` | `pnpm type-lint` 15/15. Tests: ui-components 1501, test-utils 1, cos 538, domains 2270, mta 117, storage 567, backup 214, legalhold 88, all pass. Keys: only the 3 below are new, none is in the i18n repo yet. Accessibility tree read from Chromium in browser tests (no dev server): table, delegate rights and MTA message size have the expected names, roles and checked/mixed/current states; disabled was not covered there. Fixed: a row whose first cell is blank left its checkbox without a name, now "Select row" (checked with the new `getExposedNames()` in test-utils, because `getByRole` takes blank cell text as a name). Full e2e run: 313 pass, 1 skipped, 1 failed on a race in the `getColumnCellsTexts` test helper, fixed; that spec then passed 20 times in a row |

## Translation keys (to add to `carbonio-admin-manage-ui-i18n`)

| Key | English | Introduced in |
|-----|---------|---------------|
| `label.select_all_rows` | Select all rows | rewrite (already on branch) |
| `label.select_row` | Select row | Task 4 (replaces `Select row {{index}}`) |
| `label.none` | None | Task 6 (checked: the only existing "None" is `mta.none`, specific to MTA) |

---

### Task 0: Put the tracker in the repo

**Files:**
- Create: `docs/superpowers/plans/2026-12-24-checkbox-radio-a11y-gaps.md` (copy of this file)

- [ ] **Step 1:** Copy `/home/zarch/.opencode/plan/2026-12-24-checkbox-radio-a11y-gaps.md` to `docs/superpowers/plans/2026-12-24-checkbox-radio-a11y-gaps.md`. From now on, update only the repo copy.
- [ ] **Step 2:** Commit: `git add docs/superpowers/plans/2026-12-24-checkbox-radio-a11y-gaps.md && git commit -m "docs: track checkbox and radio accessibility gaps"`

### Task 1: axe helper in test-utils (gap 8)

**Files:**
- Modify: `packages/test-utils/package.json`: `pnpm add -D axe-core@^4.14.1 --filter admin-ui-test-utils`
- Create: `packages/test-utils/src/browser/utils/a11y.ts`
- Modify: `packages/test-utils/src/browser/utils/index.ts` (export it)
- Test: `packages/test-utils/src/browser/utils/tests/a11y.browser.test.tsx`
- Test: `packages/ui-components/src/components/inputs/tests/{checkbox,radio,radio-group}.browser.test.tsx`

**Interfaces:**
- Produces: `expectNoA11yViolations(context: Element): Promise<void>`. It runs `axe.run(context, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })` and asserts `expect(violations.map((v) => \`${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}\`)).toEqual([])`, so failures list the rule and the node. Exported from `admin-ui-test-utils`.

- [ ] **Step 1: Failing tests** in `a11y.browser.test.tsx`:
  - `'passes for a labelled checkbox'`: render `<label><input type="checkbox" /> Accept</label>` → `await expectNoA11yViolations(container)` resolves.
  - `'fails for a checkbox without a name'`: render `<input type="checkbox" />` → `await expect(expectNoA11yViolations(container)).rejects.toThrow(/label/)`.
- [ ] **Step 2:** `pnpm vitest run packages/test-utils/src/browser/utils/tests/a11y.browser.test.tsx` → FAIL (module not found).
- [ ] **Step 3:** Implement `a11y.ts` and the export. Keep it free of app imports (rule 4 of "Avoiding Flaky Tests").
- [ ] **Step 4:** Re-run → PASS.
- [ ] **Step 5:** In each of the 3 input test files, add `it('has no axe violations', …)`. Render in one container: a labelled control, one with a description, a checked one, a disabled one, a checked+disabled one (`RadioGroup` with `legend` for radios), then `await expectNoA11yViolations(screen.container)`. Run the 3 files → PASS. If `color-contrast` fails on the disabled state, that is expected (WCAG exempts disabled controls): pass `{ rules: { 'color-contrast': { enabled: false } } }` **only** in that disabled-only test, by adding an optional `options?: axe.RunOptions` 2nd parameter merged into the run options.
- [ ] **Step 6:** Commit `test: add axe accessibility assertions helper`. Update the change log.

### Task 2: Require an accessible name by type (gap 6)

**Files:**
- Create: `packages/ui-components/src/components/inputs/accessible-name.ts`
- Modify: `inputs/Checkbox.tsx`, `inputs/Radio.tsx`, `inputs/RadioGroup.tsx`
- Test: the 3 input browser tests (type-level cases)

**Interfaces:**
- Produces:
  ```ts
  /** ReactNode minus the values that render nothing, so `label={undefined}` can't satisfy the first branch. */
  type VisibleNode = Exclude<React.ReactNode, null | undefined | boolean>;
  export type ControlName =
    | { label: VisibleNode; 'aria-label'?: string; 'aria-labelledby'?: string }
    | { label?: undefined; 'aria-label': string; 'aria-labelledby'?: string }
    | { label?: undefined; 'aria-label'?: string; 'aria-labelledby': string };
  export type GroupName =
    | { legend: VisibleNode; 'aria-label'?: string; 'aria-labelledby'?: string }
    | { legend?: undefined; 'aria-label': string; 'aria-labelledby'?: string }
    | { legend?: undefined; 'aria-label'?: string; 'aria-labelledby': string };
  ```
  `CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'id' | 'aria-label' | 'aria-labelledby'> & { description?: ReactNode; indeterminate?: boolean (Task 3) } & ControlName`. Same pattern for `RadioProps` and `RadioGroupProps<T>` (with `GroupName`).

- [ ] **Step 1: Failing type tests.** Append to `checkbox.browser.test.tsx`, `radio.browser.test.tsx` and `radio-group.browser.test.tsx` a `describe('accessible name typing')` with one `it` that only renders valid cases, plus `// @ts-expect-error -- a checkbox needs label, aria-label or aria-labelledby` above `<Checkbox checked onChange={noop} />` (the same for `<Radio value="a" />` and `<RadioGroup value="a" onChange={noop}>`).
- [ ] **Step 2:** `pnpm --filter @zextras/ui-components type-check` → FAIL ("Unused '@ts-expect-error' directive").
- [ ] **Step 3:** Implement the types and use them in the 3 components. Destructuring stays the same; `label`/`legend` can now be `undefined` only in the aria branches.
- [ ] **Step 4:** `pnpm type-check` (root, all workspaces) → PASS. A call site that fails is a real nameless control: give it a `label` or an `aria-label`, and list it under Notes in the change log.
- [ ] **Step 5:** Run the 3 input test files → PASS. Commit `feat: require an accessible name on checkbox, radio and radio group`.

### Task 3: Indeterminate checkbox (gap 4)

**Files:**
- Modify: `inputs/Checkbox.tsx`, `inputs/Checkbox.module.css`
- Modify: `display/default-header-factory.tsx`, `custom/custom-table-header-factory.tsx`
- Test: `inputs/tests/checkbox.browser.test.tsx`, `display/tests/table-selection.browser.test.tsx`, `custom/tests/custom-table-header-factory.test.tsx`

**Interfaces:**
- Produces: `Checkbox` prop `indeterminate?: boolean` (default `false`), synced to `HTMLInputElement.indeterminate` after every render where it changes. Keep the caller's `ref` working: combine it with an inner ref using the existing `hooks/useCombinedRefs`.

- [ ] **Step 1: Failing tests** in `checkbox.browser.test.tsx`:
  - `'exposes the mixed state when indeterminate'`: `<Checkbox aria-label="All" indeterminate checked={false} onChange={noop} />` → `expect(input.indeterminate).toBe(true)` and `await expect.element(getByRole('checkbox', { name: 'All' })).toBePartiallyChecked()`. Don't add an `aria-checked` attribute: the native `indeterminate` property already exposes "mixed".
  - `'clears the mixed state when indeterminate turns false'`: re-render with `indeterminate={false}` → `input.indeterminate === false`.
  - In `table-selection.browser.test.tsx`: select 1 of 3 rows → "Select all rows" is partially checked; select all → checked and not partial; deselect all → not checked.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. SVG: add `<path className={styles.dash} d="M6.67 10h6.66" />` next to `.check`. CSS: `.dash` styled like `.check`, `.input:indeterminate + .icon .box` filled like checked, `.input:indeterminate + .icon .dash { opacity: 1 }`, `.input:indeterminate + .icon .check { opacity: 0 }`, plus the disabled and forced-colors variants that mirror the checked ones.
- [ ] **Step 4:** Both headers pass `indeterminate={selectionMode && !allSelected}`.
- [ ] **Step 5:** Run the 3 test files → PASS. Commit `feat: indeterminate state for checkbox and select-all`.

### Task 4: Name row checkboxes by their row (gaps 1, 3)

**Files:**
- Modify: `display/Table.tsx` (`TRow`), `display/default-row-factory.tsx`
- Modify: `custom/clickable-row-factory.tsx` (`ClickableRow`), `custom/hoverable-row-factory.tsx` (`TRow`)
- Test: `display/tests/table-selection.browser.test.tsx`, `custom/tests/clickable-row-factory.browser.test.tsx`, `custom/tests/hoverable-row-factory.browser.test.tsx`, plus each factory's jsdom `.test.tsx` that matches `Select row N`

**Interfaces:**
- Produces: optional `label?: string` on the 3 row types (JSDoc: "Accessible name of the row's selection checkbox; defaults to the first cell's text").
- Produces (shared, `custom/row-checkbox-name.ts`): `rowCheckboxName(row: { label?: string; columns: ReadonlyArray<unknown> }, firstCellId: string, fallback: string): { 'aria-label': string } | { 'aria-labelledby': string }`. It returns `{ 'aria-label': row.label }` when `label` is non-empty, `{ 'aria-labelledby': firstCellId }` when there are columns, and `{ 'aria-label': fallback }` otherwise. The return type fits `ControlName` from Task 2.
- Each factory: `const firstCellId = useId()`; the first `<td>` gets `id={firstCellId}`; the fallback is `t('label.select_row', 'Select row')`.

- [ ] **Step 1: Failing tests**, for each of the 3 factories:
  - `'names the row checkbox after the first cell'`: columns `['jane@example.com', 'Active']` → `getByRole('checkbox', { name: 'jane@example.com' })` exists.
  - `'uses the row label when given'`: first column `<span aria-hidden="true" />`, `label: 'Jane'` → checkbox named `Jane` (Review Focus 1).
  - `'falls back to a translated name without columns'`: `columns: []` → checkbox named `Select row`.
  - Update the existing `Select row 1` assertions to the first-cell name.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. While in the two custom factories, rewrite `getTableRowClassNames` with `clsx` (no `push`).
- [ ] **Step 4:** Run the factory tests, then every app test that clicks table checkboxes: `pnpm test` in `apps/admin-ui-domains`, `apps/admin-ui-cos`, `apps/admin-ui-mta`, `apps/admin-ui-storage`, `apps/admin-ui-backup`, `apps/admin-ui-legalhold`. Fix any assertion that relied on `Select row N`. Note: `domain-resources.browser.test.tsx` and e2e `DomainsResourcesList.ts` use `DataTable`'s `'Select row'`. Leave them.
- [ ] **Step 5:** Commit `feat: name table row checkboxes after their row`. Add `label.select_row` to Translation keys (already listed).

### Task 5: Keyboard-operable clickable rows (gap 7)

**Files:**
- Create: `custom/row-keyboard.ts`
- Modify: `display/default-row-factory.tsx`, `custom/clickable-row-factory.tsx`, `custom/hoverable-row-factory.tsx`
- Modify: `display/Table.module.css` (`.bodyRow.clickable:focus-visible`), `custom/clickable-row-factory.module.css` and `custom/hoverable-row-factory.module.css` (`.tableRow.clickable:focus-visible`): `outline: 2px solid var(--color-primary-regular); outline-offset: -2px;`
- Test: the 3 factory browser tests

**Interfaces:**
- Produces: `activateOnEnterOrSpace(handler: React.ReactEventHandler): React.KeyboardEventHandler<HTMLTableRowElement>`. When `event.target === event.currentTarget` and `event.key` is `'Enter'` or `' '`, it calls `event.preventDefault()` then `handler(event)`. Otherwise it does nothing (Review Focus 2).
- Each factory, only when the row is clickable (the existing `isClickable`/`clickable` computation): `tabIndex={0}`, `onKeyDown={activateOnEnterOrSpace(onClick)}`, `aria-current={selected ? 'true' : undefined}`.

- [ ] **Step 1: Failing tests**, for each factory:
  - `'clickable rows are in the tab order'`: Tab from the document start → the row has focus (`toHaveFocus()` on `getByRole('row', { name: /jane@example.com/ })`).
  - `'Enter activates the focused row'` and `'Space activates the focused row'`: `row.onClick` is called once (or the selection `onChange` for clickable-select rows), and for Space `defaultPrevented` is true (Review Focus 3).
  - `'Space on the row checkbox toggles only the checkbox'`: with `showCheckbox`, focus the checkbox, press Space → checkbox `onChange` once, `row.onClick` not called.
  - `'non-clickable rows are not focusable'`: `clickable: false` → the row has no `tabindex`.
  - `'marks the selected clickable row as current'`: selected → `aria-current="true"`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Lint check already done: `<tr tabIndex onKeyDown aria-current>` passes the repo ESLint config.
- [ ] **Step 4:** Run the factory tests and the app suites from Task 4 → PASS. Tests that count Tab stops may now see extra stops; update them, and record each one under Notes.
- [ ] **Step 5:** Commit `feat: make clickable table rows keyboard operable`.

### Task 6: Delegate rights as radios (gap 5)

**Files:**
- Modify: `apps/admin-ui-domains/src/views/edit-account/delegates-section/simplified-rights-actions.tsx`, `simplified-rights-actions.module.css`
- Modify: `apps/admin-ui-domains/src/views/edit-account/delegates-section/utils.tsx` (pure mapping helpers)
- Modify: `packages/e2e/ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameDelegatesTab.ts` (line ~31: `getByRole('checkbox', …)` → `getByRole('radio', …)`; update the comment on line 5)
- Test: `apps/admin-ui-domains/src/views/edit-account/tests/delegates-section.browser.test.tsx`

**Interfaces:**
- Produces in `utils.tsx`:
  ```ts
  export type ReadRight = 'none' | 'readWrite' | 'readOnly';
  export type SendRight = 'none' | 'sendAs' | 'sendOnBehalf';
  export function toSimplifiedRightsChecks(read: ReadRight, send: SendRight): SimplifiedRightsChecks;
  ```
- The component replaces the 4 boolean states with `const [readRight, setReadRight] = useState<ReadRight>('none')` and `const [sendRight, setSendRight] = useState<SendRight>('none')`. The two `<fieldset>`s become `<RadioGroup legend={…existing heading…} value={readRight} onChange={setReadRight}>` with `<Radio value="none" label={t('label.none', 'None')} />`, then the 2 existing options with their existing labels. Add stays disabled while both are `'none'` (same rule as now). After a successful add, reset both to `'none'` (Review Focus 5).

- [ ] **Step 1: Failing tests** in `delegates-section.browser.test.tsx`:
  - `'read and send rights are radio groups with None selected'`: `getByRole('radiogroup', { name: 'Read options' })` and `{ name: 'Send options' }` exist; `getByRole('radio', { name: 'None' })` ×2 are checked; Add is disabled.
  - `'choosing Read Only then Read / Write keeps one read right'`: only `Read / Write` is checked.
  - `'adds the chosen rights'`: pick a delegate, `Read Only` + `Send on Behalf of`, click Add → poll the batch interceptor; the body grants `sendOnBehalfOf` and the read-only folder right (mirror the existing checkbox-based assertion); end on the success snackbar; both groups are back to None.
  - Unit test in the existing utils test file (or a new `utils.test.ts`): `toSimplifiedRightsChecks('readOnly', 'sendAs')` → `{ readRightCheck: true, readWriteRightCheck: false, sendRightCheck: true, sendBehalfRightCheck: false }`; `('none','none')` → all false.
  - Rewrite the old checkbox-based delegate tests to the radios.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Remove `.rightsGroup`/`.rightsLegend` CSS that `RadioGroup` now covers. Keep the 50% two-column layout by wrapping each `RadioGroup` in a `div` with the width class (`RadioGroup`'s own CSS wins over Tailwind, see its JSDoc). Migrate any `Container`/`Row` in the touched JSX to `div` plus CSS module or Tailwind.
- [ ] **Step 4:** Run the delegates tests and `add-delegate-sections.browser.test.tsx` → PASS. Type-check `packages/e2e`.
- [ ] **Step 5:** Commit `feat: delegate rights as radio groups`. Add `label.none` to Translation keys.

### Task 7: axe in the migrated screens (gap 8)

**Files (one `it('has no axe violations in <area>')` each, scoped to the region holding the controls, e.g. `getByRole('radiogroup', { name }).element()` or the enclosing `<fieldset>`/section):**
- `apps/admin-ui-cos/src/views/cos/advanced/tests/cos-quota-notification.browser.test.tsx`
- `apps/admin-ui-cos/src/views/cos/create-new-cos/tests/create-new-cos.browser.test.tsx` (edition field)
- `apps/admin-ui-domains/src/views/edit-account/tests/delegates-section.browser.test.tsx` (rights groups, after Task 6)
- `apps/admin-ui-domains/src/views/edit-account/tests/add-delegate-sections.browser.test.tsx`
- `apps/admin-ui-domains/src/views/edit-account/tests/edit-account-quota-notification.browser.test.tsx`
- `apps/admin-ui-domains/src/views/manage/active-sync/tests/active-device-detail.browser.test.tsx`
- `apps/admin-ui-domains/src/views/manage/address-book/tests/add-address-book-panel.browser.test.tsx`
- `apps/admin-ui-domains/src/views/manage/address-book/tests/address-book-detail-panel.browser.test.tsx`
- `apps/admin-ui-domains/src/views/manage/mailing-list/tests/edit-distribution-list.browser.test.tsx` (send-as permission group and modal)
- `apps/admin-ui-mta/src/views/mta/mta-advanced/MTA-advanced.browser.test.tsx` (message size)
- `apps/admin-ui-storage/src/views/data-volumes/create-volume/advanced-create-volume/tests/advanced-mailstores-config.browser.test.tsx`
- `apps/admin-ui-storage/src/views/data-volumes/create-volume/tests/mailstores-create.browser.test.tsx`
- `apps/admin-ui-storage/src/views/hsm/create-hsm-policy/tests/hsm-policy-settings.browser.test.tsx`
- `apps/admin-ui-storage/src/views/hsm/edit-hsm-policy/tests/edit-hsm-policy-detail-section.browser.test.tsx`
- `apps/admin-ui-storage/src/views/s3-connectors/tests/verify-changes-modal.browser.test.tsx`
- `packages/ui-components/src/components/display/tests/table-selection.browser.test.tsx`, `custom/tests/clickable-row-factory.browser.test.tsx`, `custom/tests/hoverable-row-factory.browser.test.tsx` (whole table, with selection on)

- [ ] **Step 1:** Add the assertions, reusing each file's existing render setup and MSW handlers.
- [ ] **Step 2:** Run each file. A violation **inside** our controls → fix the cause in this PR. A violation from a component outside this PR's scope (e.g. a `ds-*` web component) → narrow the scope to the controls, and record the rule id and component under "Out-of-scope findings" below, so it can be ticketed.
- [ ] **Step 3:** Commit `test: axe checks on screens with checkboxes and radios`.

### Task 8: Verification and hand-off (gaps 2, 8)

- [x] **Step 1:** `pnpm type-lint` → 0 errors.
- [x] **Step 2:** Run the tests of `packages/ui-components`, `packages/test-utils`, `apps/admin-ui-cos`, `apps/admin-ui-domains`, `apps/admin-ui-mta`, `apps/admin-ui-storage`, `apps/admin-ui-backup`, `apps/admin-ui-legalhold` → all pass. Paste the summaries into the change log.
- [x] **Step 3:** Check that Translation keys lists every new `t()` key (`git diff main...HEAD | grep -oE "t\('[a-z_.]+'" | sort -u`, compared against the i18n repo).
- [x] **Step 4:** Accessibility-tree spot check with the chrome-devtools/playwright MCP on the dev server, for one table, the delegates rights and the MTA message size: names, roles, states (checked, mixed, disabled, current) as expected. Record the result.
- [x] **Step 5:** Fill in the manual screen-reader checklist below for the human pass (not automatable here), then commit the tracker.

## Manual screen-reader checklist (for a human with NVDA+Firefox / VoiceOver+Safari)

- [ ] Checkbox with description: name, then description, then state are read; Space toggles.
- [ ] RadioGroup: the group name is read on entry; arrows move the selection; Tab leaves the group.
- [ ] Disabled radio group: the radios are announced as unavailable; other controls in the group still work.
- [ ] Table: Tab reaches a clickable row; Enter opens it; the row checkbox is announced with the row's name; "Select all" is announced as "half checked"/"mixed" when some rows are selected.
- [ ] Table: on Tab to a clickable row, enough of the row is read to know which one it is. Chromium exposes no name for a focusable `<tr>`; if too little is read, name the row after its first cell too.
- [ ] Delegate rights: two groups, None selected by default.
- [ ] Windows High Contrast: the controls and the focus ring stay visible.

## Out-of-scope findings

| Screen | axe rule | Component | Ticket |
|--------|----------|-----------|--------|
| COS and account quota notification | `color-contrast`: 4.32:1, needs 4.5:1 | Show/Hide link (`.disclose` in both `quota-notification.module.css`): `--color-primary-text-regular` on the `gray5` card. Excluded from the two checks | |
| Active sync wipe dialog, and every `CustomModal` | `button-name` | The two focus-trap buttons in `CustomModal.tsx` have no name (`Popper.tsx` has the same pattern). The check covers the dialog itself, which doesn't contain them | |
| S3 connector verify dialog, and every unnamed `ds-icon` | `svg-img-alt` | `ds-icon.ts` always sets `role="img"`, also without an `aria-label`. Excluded from the check | |
| Dialogs built on `CustomModal` | not axe: WCAG 2.4.3 Focus Order | Focus does not move into the dialog on opening, and Tab leaves it after the last button. Same result with the old checkbox's `tabindex="0"`, so not caused by this PR. The trap also only looks for `[tabindex]`, which native buttons and inputs don't have | |
