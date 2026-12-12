# E2E false-positive audit: `packages/e2e`

Branch `e2e-tests-setup` @ `acdd07fcb`. This was a read-only analysis: no test was run and no file changed.

## Scope and definition

- **Scope:** all 24 spec files in `packages/e2e/TestsLogic/AdminUITests`, which hold **307 tests**. I also read every page-object helper that runs an assertion for a spec (`checkDefaultToggleStates`, `checkInputsNotEmpty`, `expectContactUnchecked`, and so on).
- **False positive:** a test that can pass while the behaviour named in its title or assertion message is broken. Three patterns cause this:
  - **A. Visibility instead of state.** The test checks only that a stateful control (switch, radio, select) is visible, and never checks its value or state.
  - **B. Vacuous negative.** The test runs `not.toBeVisible()` with nothing first proving that the screen loaded. The check passes at once, before the UI renders, and it also passes if the step before it failed quietly.
  - **C. Wrong target.** The locator or the property asserted cannot prove the claim. Examples: it matches some other element, the condition was already true before the action, or the test asserts "attached" while claiming "visible".

## Summary

| Category | Confirmed | Likely | Total |
|---|---|---|---|
| A. Visibility instead of state | 4 | 1 | 5 |
| B. Vacuous negative | 3 | 6 | 9 |
| C. Wrong target | 6 | 3 | 9 |
| **Total** | **13** | **10** | **23** |

**23 of 307 tests (7.5%)** are false positives or likely ones: 13 confirmed and 10 likely. Each test runs in 3 browser projects, so the test runs count 69 of these results.

Most of them are in `DomainsUserAccountSettingsTests` (7 tests), the white-label/dark-mode tests (4) and `Notifications.spec.ts` (3).

**Not counted** (listed at the end):
- 7 weak assertions;
- the 6 Privacy tests, which look like false positives but are not;
- 19 `test.fail`/`test.fixme` markers, 2 of which hide other regressions.

---

## A. Visibility instead of state (5)

The user's example pattern: a switch or radio is asserted `toBeVisible()`, and its checked state is never read. If the default changes or the control stops working, the test still passes.

| # | Test | Location | What is asserted | What should be asserted | Confidence |
|---|---|---|---|---|---|
| A1 | ATC03-01-19 Enable Compression / Set as current toggles | `StorageComponent/ServerDetailsTests.spec.ts:150-157` | both switches `toBeVisible()` | `toBeChecked()` / `not.toBeChecked()` for the default state | Confirmed |
| A2 | ATC05-02-09 Limit server pool toggle | `ClassOfServiceComponent/COSComponent.spec.ts:185-192` | switch `toBeVisible()` | the switch's default state | Confirmed |
| A3 | ATC03-01-18 Volume type radios | `StorageComponent/ServerDetailsTests.spec.ts:140-148` | 3 radios `toBeVisible()` | which radio is checked by default (`toBeChecked()`) | Confirmed |
| A4 | ATC12-01-37 Mail messages size radios | `MailsTransferAgentComponent/MTAComponentSecond.spec.ts:60-71` | 2 radios `toBeVisible()` | which of "No size limit" / "Custom max size" is checked | Confirmed |
| A5 | ATC02-07-14 Saving a language change | `DomainsComponent/DomainsUserAccountSettingsTests.spec.ts:505` (locator `Domains/UserNameGeneralTab.ts:17`) | page-wide text `"German - Deutsch"` `toBeVisible()` | `expect(general.languageDropdown).toHaveText('German - Deutsch')` | Likely (it works today, but only indirectly, and it would pass on any visible "German - Deutsch" text) |

---

## B. Vacuous negatives (9)

`expect(x).not.toBeVisible()` passes as soon as `x` is missing. If nothing first proves that the target screen rendered, the assertion passes **before the UI catches up**. It also passes if the step before it went to the wrong screen. The positive twin of each test (for example ATC02-07-04) shows the locator can match, but that does not order the negative check after the render.

| # | Test | Location | Why it can pass vacuously | Confidence |
|---|---|---|---|---|
| B1 | ATC02-06-07 Delegated admin has restricted access | `DomainsComponent/DomainsDelegatedAdminsTests.spec.ts:212-215` | `adminLoginPage.login()` only clicks Login (`Pages/AdminLoginPage.ts`). The very next lines assert that the COS and Subscription tabs are **not** visible. If login fails, the login page has no side menu, so the test passes. If the console is still loading, it also passes. Nothing checks that the delegated admin actually got in. | Confirmed |
| B2 | ATC02-03-10 Global: disable dark mode | `DomainsComponent/DomainsGlobalTests.spec.ts:204` | `not.toBeVisible()` on `[data-darkreader-mode]` runs right after `reload()`, before Dark Reader would apply. The positive twin ATC02-03-09 is `test.fail` (Issue #59), so this locator is never shown to match. | Confirmed |
| B3 | ATC02-02-02 Domain: disable dark mode | `DomainsComponent/DomainsDetailsTests.spec.ts:64` | Same as B2. Its twin ATC02-02-01 is `test.fail` (Issue #91). | Confirmed |
| B4 | ATC02-07-06 Mail not saved in Sent when "Save to Sent" is off | `DomainsUserAccountSettingsTests.spec.ts:269-273` | It clicks Sent and at once asserts the mail is not listed. The check passes while the Sent list is still loading, and also if the folder never switched. Nothing waits for the Sent list to render. | Likely (high) |
| B5 | ATC02-07-08 Cannot create a private chat | `DomainsUserAccountSettingsTests.spec.ts:327` | It asserts `createButton` is not visible right after `selectCreateNewChatWsc()`. The button is scoped to the modal, so it passes whenever the modal has not opened yet, or never opens. | Likely (high) |
| B6 | ATC02-07-10 Cannot use video calls | `DomainsUserAccountSettingsTests.spec.ts:378-389` | Both negative checks run right after a click: "Your virtual rooms" after opening the Chats tab, and "New Virtual Room" after opening the New menu. Both pass before the panel or dropdown renders. The second message also says "should be visible" while the test asserts `not`. | Likely (high) |
| B7 | ATC02-07-12 Online status hidden | `DomainsUserAccountSettingsTests.spec.ts:448-452` | It asserts `usersOnlineStatus` is hidden right after clicking the conversation, before the chat info panel loads. | Likely (high) |
| B8 | ATC02-07-03 Chats tab hidden when chat is off | `DomainsUserAccountSettingsTests.spec.ts:183-186` | `ensureMailTabReady` waits for the shell, but module icons in the side menu register asynchronously, so the Chats icon can still be missing when the check runs. | Likely (medium) |
| B9 | ATC02-07-01 Cannot create a group chat | `DomainsUserAccountSettingsTests.spec.ts:134` (`Chats/Modals/NewChatsWscModal.ts:41-44`) | It asserts the third contact's chip shows the "unchecked" `Square` icon. That is the chip's **initial** state, so the test passes even if the click on that chip never landed or was not handled. It needs a positive proof that the click was processed, such as the second contact being added as a chip. | Likely (medium) |

---

## C. Wrong target (9)

| # | Test | Location | Problem | Confidence |
|---|---|---|---|---|
| C1 | ATC02-03-14 Quarantine inputs are not empty | `DomainsGlobalTests.spec.ts:242-245`, `Domains/DomainsQuarantine.ts:6-8,16-18` | The "inputs" are `[class*="_outerWrapper_"]`, the `LabeledValue` wrapper, and that wrapper always contains the **label** `<span>` (`packages/ui-components/src/components/inputs/labeled-value.tsx:31-32`). `not.toBeEmpty()` can never fail, even when the values are empty. It should target the `[class*="_value_"]` child. | Confirmed |
| C2 | ATC02-03-06 Global: add a dark-mode logo | `DomainsGlobalTests.spec.ts:156-165` | The test sets `darkWebAppLogo`, then only switches the end-user dark mode on and off and checks the `<html>` attribute. **The logo is never asserted.** | Confirmed |
| C3 | ATC09-01-02 Information notifications list | `Notifications.spec.ts:20-24` | It clicks the filter, then asserts `page.locator('table')` is visible. The table was already visible before the click (see ATC09-01-01), so the filter is not checked. It should assert the selected filter or the rows' severity. | Confirmed |
| C4 | ATC09-01-03 Warning notifications list | `Notifications.spec.ts:26-30` | Same as C3. | Confirmed |
| C5 | ATC09-01-04 Error notifications list | `Notifications.spec.ts:32-36` | Same as C3. | Confirmed |
| C6 | ATC05-02-01 Default COS name is visible | `COSComponent.spec.ts:52`, `ClassOfService/GeneralInformation.ts:12` | `getByText('default', {exact: true}).last()`. The locator's own comment says the breadcrumb shows the same text first. If the name value is missing, `.last()` falls back to the breadcrumb and the test still passes. It should be scoped to the read-only field. | Confirmed |
| C7 | ATC02-02-08 Domain: add a dark-mode logo | `DomainsDetailsTests.spec.ts:126-138` | The test never turns dark mode on, and asserts `toBeAttached()` on the dark logo while its message says "should be visible". It proves the `src` is somewhere in the header DOM, not that the logo is shown in dark mode. | Likely |
| C8 | ATC06-01-07 Status and Expires cards | `Subscription.spec.ts:76-80`, `Subscription/SubscriptionPage.ts:8-9` | `[class*="card"]` `.nth(0)` / `.nth(1)` match any class containing "card", such as `_editionCard_` or wrappers. The test passes when any two such elements exist, even if the Status and Expires cards are gone. | Likely |
| C9 | ATC02-09-13 Create tab shows the default Type and Status | `DomainsResourcesTests.spec.ts:143-150`, `Modals/CreateResourceModal.ts:12-13` | `page.locator('"Meeting Room"')` and `page.locator('"Active"')` are page-wide. The resources list behind the panel can provide the text. It should be scoped to the summary panel. | Likely |

---

## Weak assertions (not counted)

These assertions are imprecise, but the test as a whole still verifies its claim, or the risk is low.

| Test | Location | Note |
|---|---|---|
| ATC02-03-04, ATC02-02-06 Light logo | `DomainsGlobalTests.spec.ts:153`, `DomainsDetailsTests.spec.ts:120-123` | `toBeAttached()` while the message says "visible". In light mode the logo is very probably visible, but the test does not prove it. |
| ATC02-03-25 LDAP status is running | `Domains/DomainsServices.ts` (`ldapStatus`) | `xpath=//*[contains(., "ldap-address-book is")]`.first() resolves to `<html>`, so `toContainText('Running')` checks the whole page. The test is saved by its second assertion: the "Stop service" button appears only while the service runs. |
| ATC05-02-08 Server Pools title | `ClassOfService/ServerPools.ts` (`title`) | `.last()` of "Server Pools" falls back to the side menu if the header is missing. The page is still proven by the "General Options" check. |
| ATC05-02-05 Delete COS | `COSComponent.spec.ts:126` | Negative check on the list after a delete. It is ordered after the delete notification, but the list can still be reloading. Low risk. |
| ATC14-01-02..04 Operations tabs | `Operations.spec.ts` | The `_tableContainer_` table is shared by the tabs. Only the per-tab title proves the tab switched. |
| ATC02-06-01 Delegated admin listed | `DomainsDelegatedAdminsTests.spec.ts:74` | `accountRow(server.domain).first()` matches any row containing the domain, so it only proves the list is not empty. |
| ATC02-03-02, ATC02-02-04, ATC13-01-05 | various | Wrong assertion **messages** only: "New logo should be visible" on a copyright check, and "Set Legal Hold" on the Unset button. The assertions themselves are right. |

## Look like false positives but are not

- **Privacy ATC07-01-02 to ATC07-01-07** (`Privacy.spec.ts:29-81`). They assert `enabledSwitch(...)` / `disabledSwitch(...)` `toBeVisible()`. The locators are `getByRole('switch', {name, checked: true|false})` (`Privacy.ts:9-10`), so visibility **does** check the state.
  - The weakness is elsewhere: after Save they only wait for the notification and never reload to check that the value persisted.
  - For clarity, `getByRole('switch', {name}).toBeChecked()` would be better.
- **The `checkDefaultToggleStates` helpers** (COS Advanced/Preferences/Features, MTA General/Inbound/Outbound/Postscreen, Backup, Domain Settings/Auth/SAML/ActiveSync, Legal Hold, DL settings) all use `toBeChecked` / `not.toBeChecked`. They are correct.
- **`disableToggle` / `enableToggle`** (`UserNameConfigurationTab.ts`, `UserNamePreferencesTab.ts`) end with a `toBeChecked` check. They are correct.

## `test.fail` and `test.fixme` (19, not counted)

10 `test.fail` and 9 `test.fixme`.

`test.fail` reports a pass when the test fails **for any reason**. Two of them hide more than the issue they name:
- **ATC05-02-06** (`COSComponent.spec.ts:129-148`). Eight soft `toBeChecked` checks run, and one switch ("Allow access to Files") is missing. A regression on any of the other 7 toggles is hidden by the expected failure.
- **ATC05-02-07** (`COSComponent.spec.ts:150-172`). `changeToggleStates()` stops at the missing Files switch (the click times out), so nothing is saved or checked. The test covers nothing while it reports an expected failure.

A suggested fix for both: remove the missing switch from the helper and drop `test.fail`, so the other 7 toggles are tested again.

## Suggested fixes by category

- **A:** replace `toBeVisible()` with `toBeChecked()` or `not.toBeChecked()`. For selects, use `toHaveText(value)` on the trigger.
- **B:** before every `not.toBeVisible()`, assert something positive that only exists once the target screen has rendered, for example:
  - the Sent list header or folder title;
  - the open modal's title;
  - the expanded dropdown;
  - the chat info header;
  - the delegated admin's console home page.

  For dark mode, assert `html` `not.toHaveAttribute('data-darkreader-scheme', 'dark')` once the header has rendered, as `expectEndUserDarkTheme` already does.
- **C:**
  - scope locators to the right element (`_value_` inside `LabeledValue`, the summary panel, the named card);
  - assert the property that changes (the selected filter or the row severity, not "a table exists");
  - assert the dark logo after turning dark mode on.
