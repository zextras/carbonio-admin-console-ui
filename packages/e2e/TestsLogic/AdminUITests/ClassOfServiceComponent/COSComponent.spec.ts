import {expect} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {cosApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/CosApi';
import {adminHeaderMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/AdminHeaderMenu';
import {advancedCos} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/AdvancedCOS';
import {classOfServiceSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/ClassOfServiceSideMenu';
import {cosList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/COSList';
import {featureSwitchAttributes, features} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/Features';
import {generalInformation} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/GeneralInformation';
import {newCos} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/NewCOS';
import {preferencesCos} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/PreferencesCOS';
import {serverPools} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/ServerPools';
import {home} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Home/Home';
import {deleteCosModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/DeleteCosModal';
import {unsavedChangesModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/UnsavedChangesModal';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {test as base} from '../../fixtures';
import {uniquePrefix} from '../../uniquePrefix';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await expect(home(adminPage).title).toBeVisible();
    await use(adminPage);
  },
});

test.describe('Admin. Class of Service tests.', () => {
  // The tests run in parallel: each one works on a COS of its own, which afterEach deletes, or only reads the
  // built-in ones. ATC05-02-24 saves the default COS, so it shares a lock with the tests that read what it changes.
  // The test COSes an interrupted run left are deleted by the setup project (setupEnvironment.ts).
  const defaultCos = 'default';
  let createdCos: Array<string>;

  test.beforeEach(() => {
    createdCos = [];
  });

  test.afterEach(async ({adminPage, server}) => {
    const api = cosApi(adminPage, server.domain);
    for (const name of createdCos) {
      await api.deleteCos(name);
    }
  });

  test('ATC05-02-01. Verify General Information for default COS @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    await classOfServiceSideMenu(adminPage).selectCos(defaultCos);
    const info = generalInformation(adminPage);
    await expect(info.title, 'General Information container should be visible').toBeVisible();
    await expect(info.nameValue, 'Default COS name should be shown').toHaveText(defaultCos);
  });

  test('ATC05-02-02. Verify General Information for defaultExternal COS @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    await classOfServiceSideMenu(adminPage).selectCos('defaultExternal');
    const info = generalInformation(adminPage);
    await expect(info.title, 'General Information container should be visible').toBeVisible();
    await expect(info.name, 'DefaultExternal COS name should be visible').toHaveValue('defaultExternal');
  });

  test('ATC05-02-03. Create new COS', async ({adminPage}, testInfo) => {
    // The create wizard accepts only lowercase letters and hyphens in the name
    // (admin console apps/admin-ui-cos/src/views/cos/create-new-cos/schema.ts), so the digits of the
    // unique prefix are spelled as letters (0 -> a, 1 -> b, ...).
    const cosName =
      'autotest-cos-' + uniquePrefix(testInfo).replace(/\d/g, (digit) => String.fromCharCode(97 + Number(digit)));
    const cosDescription = uniquePrefix(testInfo) + ' Autotest Description';
    const cosNotes = uniquePrefix(testInfo) + ' Autotest Notes';
    createdCos.push(cosName);

    await openAdminTab(adminPage, 'classOfService');
    const header = adminHeaderMenu(adminPage);
    await header.createButton.click();
    await header.createMenuNewCos.click();

    await newCos(adminPage).fillAndCreate(cosName, cosDescription, cosNotes);

    const info = generalInformation(adminPage);
    await expect(info.title).toBeVisible();
    await expect(info.name).toHaveValue(cosName.toLowerCase());
    await expect(info.description).toHaveValue(cosDescription);
    await expect(info.notes).toHaveText(cosNotes);
  });

  test('ATC05-02-04. Update COS', async ({adminPage, server}, testInfo) => {
    const cosName = uniquePrefix(testInfo) + ' Autotest COS';
    const cosDescription = uniquePrefix(testInfo) + ' Autotest Description';
    const cosNotes = uniquePrefix(testInfo) + ' Autotest Notes';

    // The test renames the COS: whichever name it ends with is deleted.
    createdCos.push(cosName, `${cosName} new`);
    await cosApi(adminPage, server.domain).createCos(cosName, cosDescription, cosNotes);

    await openAdminTab(adminPage, 'classOfService');
    const list = cosList(adminPage);
    await expect(list.cosListTable, 'COS List page should be opened').toBeVisible();

    await list.columnCell(cosName).click();
    const info = generalInformation(adminPage);
    await expect(info.title, 'General Information page should be opened').toBeVisible();

    await info.editCos(`${cosName} new`, `${cosDescription} new`, `${cosNotes} new`);

    // What the server stored, not what the edited form still shows.
    expect(
      await cosApi(adminPage, server.domain).getCosAttributes(`${cosName} new`, ['cn', 'description', 'zimbraNotes']),
      'The COS should be saved with the new name, description and notes',
    ).toEqual({cn: `${cosName} new`, description: `${cosDescription} new`, zimbraNotes: `${cosNotes} new`});
  });

  test('ATC05-02-05. Delete COS', async ({adminPage, server}, testInfo) => {
    const cosName = uniquePrefix(testInfo) + ' Autotest COS';
    const cosDescription = uniquePrefix(testInfo) + ' Autotest Description';
    const cosNotes = uniquePrefix(testInfo) + ' Autotest Notes';

    // Deleted by the test itself, and by afterEach if the test fails before.
    createdCos.push(cosName);
    await cosApi(adminPage, server.domain).createCos(cosName, cosDescription, cosNotes);

    await openAdminTab(adminPage, 'classOfService');
    const list = cosList(adminPage);
    await expect(list.cosListTable, 'COS List page should be opened').toBeVisible();

    await list.columnCell(cosName).click();
    const info = generalInformation(adminPage);
    await expect(info.title, 'General Information page should be opened').toBeVisible();

    await info.deleteButton.click();
    // The console stores and shows COS names in lowercase.
    await clickAndAwaitNotification(
      adminPage,
      deleteCosModal(adminPage).confirmButton,
      notifications.namedItemDeleted(cosName.toLowerCase()),
    );
    await expect(list.cosListTable, 'COS List page should be opened').toBeVisible();
    // A listed COS that is kept proves the list has loaded, so the deleted one's absence means something.
    await expect(list.columnCell('defaultExternal'), 'The COS list should show the built-in COS').toBeVisible();
    await expect(list.columnCell(cosName), 'The deleted COS should not be listed').toBeHidden();
  });

  test('ATC05-02-06. Change COS default toggle states @shallow', async ({adminPage, server}, testInfo) => {
    const cosName = uniquePrefix(testInfo) + ' Autotest COS';
    const cosDescription = uniquePrefix(testInfo) + ' Autotest Description';
    const cosNotes = uniquePrefix(testInfo) + ' Autotest Notes';

    const api = cosApi(adminPage, server.domain);
    createdCos.push(cosName);
    await api.createCos(cosName, cosDescription, cosNotes);
    // The server decides the defaults of a new COS (it creates one with Tasks off), so the switches
    // are checked against what it stored.
    const cosAttrs = await api.getCosAttributes(cosName.toLocaleLowerCase(), featureSwitchAttributes);

    await openAdminTab(adminPage, 'classOfService');
    await expect(cosList(adminPage).cosListTable, 'COS List page should be opened').toBeVisible();

    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(cosName.toLocaleLowerCase());
    await expect(generalInformation(adminPage).title, 'General Information page should be opened').toBeVisible();

    await menu.features.click();
    const featuresScreen = features(adminPage);
    await expect(featuresScreen.title, 'Feature page should be opened').toBeVisible();
    await featuresScreen.checkToggleStates(cosAttrs);
  });

  test('ATC05-02-07. Change COS toggle states', async ({adminPage, server}, testInfo) => {
    const cosName = uniquePrefix(testInfo) + ' Autotest COS';
    const cosDescription = uniquePrefix(testInfo) + ' Autotest Description';
    const cosNotes = uniquePrefix(testInfo) + ' Autotest Notes';

    const api = cosApi(adminPage, server.domain);
    createdCos.push(cosName);
    await api.createCos(cosName, cosDescription, cosNotes);
    const initialCosAttrs = await api.getCosAttributes(cosName.toLocaleLowerCase(), featureSwitchAttributes);

    await openAdminTab(adminPage, 'classOfService');
    await expect(cosList(adminPage).cosListTable, 'COS List page should be opened').toBeVisible();

    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(cosName.toLocaleLowerCase());
    await expect(generalInformation(adminPage).title, 'General Information page should be opened').toBeVisible();

    await menu.features.click();
    const featuresScreen = features(adminPage);
    await expect(featuresScreen.title, 'Feature page should be opened').toBeVisible();
    // The switches must show the stored COS before they are flipped, or the flip proves nothing.
    await featuresScreen.checkToggleStates(initialCosAttrs);

    await featuresScreen.changeToggleStates();
    await clickAndAwaitNotification(adminPage, featuresScreen.saveButton, notifications.changesSavedSucessfully);
    // Reloaded, so the switches show the saved COS and not the form's local state.
    await adminPage.reload();
    await expect(featuresScreen.title, 'Feature page should be opened').toBeVisible();
    await featuresScreen.checkToggleStatesAfterChange(initialCosAttrs);
  });

  test('ATC05-02-08. Server Pools. Verify header titles should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    const pools = serverPools(adminPage);
    await expect(pools.title, 'Server Pools header title should be visible').toBeVisible();
    await expect(pools.generalOptionsTitle, 'General Options header title should be visible').toBeVisible();
  });

  test('ATC05-02-09. Server Pools. Verify Limit server pool toggle should be visible @shallow', async ({adminPage, server}, testInfo) => {
    // The switch is on unless the COS lists pool servers and all of them are disabled
    // (admin console apps/admin-ui-cos/src/views/cos/cos-server-pools/cos-server-pools.tsx, allDisabled).
    // A COS of its own, with its pool emptied: the server fills a new COS's pool with the mailbox servers, and
    // the default COS may list some too (a seeded server puts every mailbox server in it).
    const cosName = (uniquePrefix(testInfo) + ' Autotest COS').toLowerCase();
    const api = cosApi(adminPage, server.domain);
    createdCos.push(cosName);
    await api.createCos(cosName, uniquePrefix(testInfo) + ' Autotest Description', uniquePrefix(testInfo) + ' Autotest Notes');
    await api.clearMailHostPool(cosName);
    const pools = await api.getCosAttributes(cosName, ['zimbraMailHostPool']);
    expect(pools, 'The COS should not list pool servers').toEqual({});

    await openAdminTab(adminPage, 'classOfService');
    await expect(cosList(adminPage).cosListTable, 'COS List page should be opened').toBeVisible();
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(cosName);
    await menu.serverPools.click();

    await expect(serverPools(adminPage).limitServerPoolSwitch, 'Limit server pool toggle should be on').toBeChecked();
  });

  test('ATC05-02-10. Server Pools. Verify search server input should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    await expect(serverPools(adminPage).searchServerInput, 'Search server input should be visible').toBeVisible();
  });

  test('ATC05-02-11. Server Pools. Verify Enable and Disable buttons should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    const pools = serverPools(adminPage);
    await expect(pools.enableButton, 'Enable button should be visible').toBeVisible();
    await expect(pools.disableButton, 'Disable button should be visible').toBeVisible();
  });

  test('ATC05-02-12. Server Pools. Verify Server Pools table should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    await expect(serverPools(adminPage).serverPoolsTable, 'Server Pools table should be visible').toBeVisible();
  });

  test('ATC05-02-13. Advanced. Verify header titles should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await expect(advancedCos(adminPage).title, 'Advanced header title should be visible').toBeVisible();
  });

  test('ATC05-02-14. Advanced. Verify default toggle states @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkDefaultToggleStates();
  });

  test('ATC05-02-15. Advanced. Verify inputs are not empty by default @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkInputsNotEmpty();
  });

  test('ATC05-02-16. Advanced. Verify Failed Login Policy inputs are disabled by default @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkInputsDisabled();
  });

  test('ATC05-02-17. Advanced. Verify Failed Login Policy dropdowns should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkDefaultDropdownValues();
  });

  test('ATC05-02-18. Preferences. Verify section titles should be visible @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await expect(prefs.title, 'Preferences header title should be visible').toBeVisible();
    await prefs.checkSectionTitlesVisibility();
  });

  test('ATC05-02-19. Preferences. Verify default toggle states @shallow', {lock: 'default-cos-save-to-sent'}, async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDefaultToggleStates();
  });

  test('ATC05-02-20. Preferences. Verify default dropdown values @shallow', async ({adminPage, server}) => {
    const cosAttrs = await cosApi(adminPage, server.domain).getCosAttributes(defaultCos, [
      'zimbraPrefMailPollingInterval',
      'zimbraPrefTimeZoneId',
    ]);
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDefaultDropdownValues(cosAttrs);
  });

  test('ATC05-02-21. Preferences. Verify default input values @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDefaultInputValues();
  });

  test('ATC05-02-22. Preferences. Save and Cancel buttons should appear after changing a setting @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.saveToSentSwitch.click();
    await expect(prefs.saveButton, 'Save button should be visible after changes').toBeVisible();
    await expect(prefs.cancelButton, 'Cancel button should be visible after changes').toBeVisible();
  });

  test('ATC05-02-23. Preferences. Verify dropdown lists should be opened @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDropdownListsOpen();
  });

  // ATC05-02-19, ATC05-02-25 and ATC02-04-07 (in DomainsTests) need Save to sent on in the default COS, so the
  // switch is turned back on after the test, in a hook so that a failed test restores it too.
  test.describe('Save to sent of the default COS', {lock: 'default-cos-save-to-sent'}, () => {
    test.afterEach(async ({adminPage, server}) => {
      const api = cosApi(adminPage, server.domain);
      await api.enableCosToggle(defaultCos, api.saveToSentToggle);
    });

    test('ATC05-02-24. Preferences. Toggle state should be changed after click', async ({
      adminPage,
      server,
    }) => {
      const api = cosApi(adminPage, server.domain);
      await openAdminTab(adminPage, 'classOfService');
      const menu = classOfServiceSideMenu(adminPage);
      await menu.selectCos(defaultCos);
      await menu.preferences.click();
      const prefs = preferencesCos(adminPage);
      await prefs.saveToSentSwitch.click();
      await clickAndAwaitNotification(adminPage, prefs.saveButton, notifications.changesSavedSucessfully);
      await expect(prefs.saveToSentSwitch, 'Toggle should be off').not.toBeChecked();
      // The form shows the click whether or not it was stored: read the default COS over SOAP.
      expect(
        await api.getCosAttributes(defaultCos, [api.saveToSentToggle]),
        'Save to sent should be saved off in the default COS',
      ).toEqual({[api.saveToSentToggle]: 'FALSE'});
    });
  });

  test('ATC05-02-25. Preferences. Cancel should revert toggle state @shallow', {lock: 'default-cos-save-to-sent'}, async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.saveToSentSwitch.click();
    await prefs.cancelButton.click();
    await expect(prefs.saveToSentSwitch, 'Toggle should be on').toBeChecked();
    await expect(prefs.saveButton, 'Save should be hidden').toBeHidden();
    await expect(prefs.cancelButton, 'Cancel should be hidden').toBeHidden();
  });

  test('ATC05-02-26. Preferences. Save and Cancel buttons should be hidden after toggle is returned to initial state @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.viewMailAsHtmlSwitch.click();
    await prefs.viewMailAsHtmlSwitch.click();
    await expect(prefs.viewMailAsHtmlSwitch, 'Toggle should be on').toBeChecked();
    await expect(prefs.saveButton, 'Save should be hidden').toBeHidden();
    await expect(prefs.cancelButton, 'Cancel should be hidden').toBeHidden();
  });

  test('ATC05-02-27. Preferences. Cancel should revert dropdown value @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.displayByDropdown.click();
    await prefs.dropdownOption('Message').click();
    await prefs.cancelButton.click();
    await expect(prefs.displayByDropdown, 'Value should be reverted').toHaveText('Conversation');
  });

  test('ATC05-02-28. Preferences. Letters should not be entered into Maximum attachment size input @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.maxAttachmentSizeInput.pressSequentially('abc');
    await expect(prefs.maxAttachmentSizeInput, 'Letters should not be entered').toHaveValue('2147483648');
  });

  test('ATC05-02-29. Preferences. Leave the tab with an unsaved toggle change. The console should ask first, and the change should not be kept @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    const prompt = unsavedChangesModal(adminPage);
    await prefs.autoAddContactsSwitch.click();
    await menu.advanced.click();
    await expect(prompt.dialog, 'Leaving with an unsaved change should ask first').toBeVisible();
    await prompt.leaveAnywayButton.click();
    await expect(advancedCos(adminPage).title, 'Advanced should be opened').toBeVisible();
    await menu.preferences.click();
    await expect(prefs.autoAddContactsSwitch, 'Toggle should be on').toBeChecked();
  });

  test('ATC05-02-30. Advanced. Change the total quota to 1.1 GB. It should be saved as whole bytes and shown as typed', async ({
    adminPage,
    server,
  }, testInfo) => {
    const api = cosApi(adminPage, server.domain);
    const cosName = `autotestcos${uniquePrefix(testInfo)}`;
    createdCos.push(cosName);
    await api.createCos(cosName, 'Autotest COS with a total quota', '');
    await api.setTotalQuota(cosName, 5 * 1024 ** 3);

    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(cosName);
    await menu.advanced.click();
    const advanced = advancedCos(adminPage);
    await expect(advanced.totalQuotaInput, 'The COS should have its own quota').toHaveValue('5');

    await advanced.totalQuotaInput.clear();
    await advanced.totalQuotaInput.pressSequentially('1.1');
    await clickAndAwaitNotification(adminPage, advanced.saveButton, notifications.changesSavedSucessfully);

    await expect
      .poll(() => api.getTotalQuota(cosName), 'The quota should be saved in the COS')
      .toEqual({type: 'limited', value: Math.round(1.1 * 1024 ** 3), source: 'cos'});
    await adminPage.reload();
    await expect(advanced.totalQuotaInput, 'The saved quota should be shown').toHaveValue('1.1');
  });
});
