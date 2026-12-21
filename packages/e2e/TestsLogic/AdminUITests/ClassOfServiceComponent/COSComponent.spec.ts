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
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {test as base} from '../../fixtures';
import {uniquePrefix} from '../../uniquePrefix';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await expect(home(adminPage).title).toBeVisible();
    await use(adminPage);
  },
});

test.describe('Admin. Class of Service tests. @AdminTests', () => {
  // The tests share the default COS toggles. Each test deletes the COSes it creates, and beforeAll and
  // afterAll delete the test COSes an interrupted run left. COSListTests deletes them too, so both files
  // hold the custom-cos lock. Only test COSes are deleted: the other ones belong to the server.
  test.describe.configure({mode: 'default', lock: 'custom-cos'});

  const defaultCos = 'default';
  let createdCos: Array<string>;

  test.beforeAll(async ({adminPage, server}) => {
    await cosApi(adminPage, server.domain).deleteLeftoverTestCos();
  });

  test.beforeEach(() => {
    createdCos = [];
  });

  test.afterEach(async ({adminPage, server}) => {
    const api = cosApi(adminPage, server.domain);
    for (const name of createdCos) {
      await api.deleteCos(name);
    }
  });

  test.afterAll(async ({adminPage, server}) => {
    await cosApi(adminPage, server.domain).deleteLeftoverTestCos();
  });

  test('ATC05-02-01. Verify General Information for default COS @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    await classOfServiceSideMenu(adminPage).selectCos(defaultCos);
    const info = generalInformation(adminPage);
    await expect(info.title, 'General Information container should be visible').toBeVisible();
    await expect(info.nameValue, 'Default COS name should be shown').toHaveText(defaultCos);
  });

  test('ATC05-02-02. Verify General Information for defaultExternal COS @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    await classOfServiceSideMenu(adminPage).selectCos('defaultExternal');
    const info = generalInformation(adminPage);
    await expect(info.title, 'General Information container should be visible').toBeVisible();
    await expect(info.name, 'DefaultExternal COS name should be visible').toHaveValue('defaultExternal');
  });

  test('ATC05-02-03. Create new COS @AdminTests', async ({adminPage}, testInfo) => {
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

  test('ATC05-02-04. Update COS @AdminTests', async ({adminPage, server}, testInfo) => {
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

  test('ATC05-02-05. Delete COS @AdminTests', async ({adminPage, server}, testInfo) => {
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

  test('ATC05-02-06. Change COS default toggle states @AdminTests @shallow', async ({adminPage, server}, testInfo) => {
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

  test('ATC05-02-07. Change COS toggle states @AdminTests', async ({adminPage, server}, testInfo) => {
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

  test('ATC05-02-08. Server Pools. Verify header titles should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    const pools = serverPools(adminPage);
    await expect(pools.title, 'Server Pools header title should be visible').toBeVisible();
    await expect(pools.generalOptionsTitle, 'General Options header title should be visible').toBeVisible();
  });

  test('ATC05-02-09. Server Pools. Verify Limit server pool toggle should be visible @AdminTests @shallow', async ({adminPage, server}, testInfo) => {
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

  test('ATC05-02-10. Server Pools. Verify search server input should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    await expect(serverPools(adminPage).searchServerInput, 'Search server input should be visible').toBeVisible();
  });

  test('ATC05-02-11. Server Pools. Verify Enable and Disable buttons should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    const pools = serverPools(adminPage);
    await expect(pools.enableButton, 'Enable button should be visible').toBeVisible();
    await expect(pools.disableButton, 'Disable button should be visible').toBeVisible();
  });

  test('ATC05-02-12. Server Pools. Verify Server Pools table should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.serverPools.click();

    await expect(serverPools(adminPage).serverPoolsTable, 'Server Pools table should be visible').toBeVisible();
  });

  test('ATC05-02-13. Advanced. Verify header titles should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await expect(advancedCos(adminPage).title, 'Advanced header title should be visible').toBeVisible();
  });

  test('ATC05-02-14. Advanced. Verify default toggle states @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkDefaultToggleStates();
  });

  test('ATC05-02-15. Advanced. Verify inputs are not empty by default @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkInputsNotEmpty();
  });

  test('ATC05-02-16. Advanced. Verify Failed Login Policy inputs are disabled by default @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkInputsDisabled();
  });

  test('ATC05-02-17. Advanced. Verify Failed Login Policy dropdowns should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.advanced.click();

    await advancedCos(adminPage).checkDefaultDropdownValues();
  });

  test('ATC05-02-18. Preferences. Verify section titles should be visible @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await expect(prefs.title, 'Preferences header title should be visible').toBeVisible();
    await prefs.checkSectionTitlesVisibility();
  });

  test('ATC05-02-19. Preferences. Verify default toggle states @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDefaultToggleStates();
  });

  test('ATC05-02-20. Preferences. Verify default dropdown values @AdminTests @shallow', async ({adminPage, server}) => {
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

  test('ATC05-02-21. Preferences. Verify default input values @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDefaultInputValues();
  });

  test('ATC05-02-22. Preferences. Save and Cancel buttons should appear after changing a setting @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.saveToSentSwitch.click();
    await expect(prefs.saveButton, 'Save button should be visible after changes').toBeVisible();
    await expect(prefs.cancelButton, 'Cancel button should be visible after changes').toBeVisible();
  });

  test('ATC05-02-23. Preferences. Verify dropdown lists should be opened @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    await preferencesCos(adminPage).checkDropdownListsOpen();
  });

  // ATC02-04-07 in DomainsTests needs Save to sent on in the default COS, so the switch is turned back on
  // after the test, in a hook so that a failed test restores it too.
  test.describe('Save to sent of the default COS', {lock: 'default-cos-save-to-sent'}, () => {
    test.afterEach(async ({adminPage, server}) => {
      const api = cosApi(adminPage, server.domain);
      await api.enableCosToggle(defaultCos, api.saveToSentToggle);
    });

    test('ATC05-02-24. Preferences. Toggle state should be changed after click @AdminTests', async ({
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

  test('ATC05-02-25. Preferences. Cancel should revert toggle state @AdminTests @shallow', async ({adminPage}) => {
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

  test('ATC05-02-26. Preferences. Save and Cancel buttons should be hidden after toggle is returned to initial state @AdminTests @shallow', async ({adminPage}) => {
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

  test('ATC05-02-27. Preferences. Cancel should revert dropdown value @AdminTests @shallow', async ({adminPage}) => {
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

  test('ATC05-02-28. Preferences. Letters should not be entered into Maximum attachment size input @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.maxAttachmentSizeInput.pressSequentially('abc');
    await expect(prefs.maxAttachmentSizeInput, 'Letters should not be entered').toHaveValue('2147483648');
  });

  test('ATC05-02-29. Preferences. Unsaved toggle change should not be kept after leaving the tab @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const menu = classOfServiceSideMenu(adminPage);
    await menu.selectCos(defaultCos);
    await menu.preferences.click();
    const prefs = preferencesCos(adminPage);
    await prefs.autoAddContactsSwitch.click();
    await menu.advanced.click();
    await expect(advancedCos(adminPage).title, 'Advanced should be opened').toBeVisible();
    await menu.preferences.click();
    await expect(prefs.autoAddContactsSwitch, 'Toggle should be on').toBeChecked();
  });
});
