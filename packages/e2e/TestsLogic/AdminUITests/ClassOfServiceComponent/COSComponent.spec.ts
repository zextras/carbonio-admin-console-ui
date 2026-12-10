import { BasePage } from "../../../ApplicationLogic/BasePage";
import { BaseTest, test } from "../../BaseTest";
import { expect } from "@playwright/test";
import { runCleanupDomains } from "../../cleanupHelpers";
import { notifications } from "../../../ApplicationLogic/Application/appData/appConstants";
import { CosPreferenceDefaultsDiffer } from "../knownIssues";

test.describe("Admin. Class of Service tests. @AdminTests", async () => {
  const defaultCos = "default";

  test.beforeAll(async ({ adminApiManager }) => {
    await adminApiManager.cosApi.DeleteAllCustomCos();
  });

  test.beforeEach(async ({ adminPageManager }) => {
    runCleanupDomains();
    await expect(adminPageManager.home.Elements.Title).toBeVisible();
  });

  test.afterEach(async ({adminPageManager, adminApiManager}) => {
    await adminApiManager.cosApi.enableCosToggle(defaultCos, adminApiManager.cosApi.CosToggles.SaveToSent);
    runCleanupDomains();
    await adminPageManager.page.close();
  });

  test.afterAll(async ({ adminApiManager }) => {
    await adminApiManager.cosApi.DeleteAllCustomCos();
  });

  test("ATC05-02-01. Verify General Information for default COS @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await expect(adminPageManager.generalInformation.Elements.Title, "General Information container should be visible").toBeVisible();
    await expect(adminPageManager.generalInformation.Elements.NameValueDefault, "Default COS name should be visible").toBeVisible();
  });

  test("ATC05-02-02. Verify General Information for defaultExternal COS @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS("defaultExternal");
    await expect(adminPageManager.generalInformation.Elements.Title, "General Information container should be visible").toBeVisible();
    await expect(adminPageManager.generalInformation.Elements.Name, "DefaultExternal COS name should be visible").toHaveValue("defaultExternal");
  });

  test("ATC05-02-03. Create new COS @AdminTests", async ({ adminPageManager }, testInfo) => { 
    // The create wizard accepts only lowercase letters and hyphens in the name
    // (admin console apps/admin-ui-cos/src/views/cos/create-new-cos/schema.ts), so the digits of the
    // unique prefix are spelled as letters (0 -> a, 1 -> b, ...).
    const cosName = "autotest-cos-" + BaseTest.getUniquePrefix(testInfo).replace(/\d/g, (digit) => String.fromCharCode(97 + Number(digit)));
    const cosDescription = BaseTest.getUniquePrefix(testInfo) + " Autotest Description"
    const cosNotes = BaseTest.getUniquePrefix(testInfo) + " Autotest Notes"
    
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);

    await adminPageManager.adminHeaderMenu.Buttons.Create.click();
    await adminPageManager.adminHeaderMenu.CreateMenu.NewCOS.click();

    await adminPageManager.newCos.Inputs.сosName.fill(cosName);
    await adminPageManager.newCos.Inputs.description.fill(cosDescription);
    await adminPageManager.newCos.Inputs.notes.fill(cosNotes);
    await adminPageManager.newCos.Buttons.Next.click();
    await adminPageManager.newCos.Buttons.Create.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.itemCreated(cosName));

    await expect(adminPageManager.generalInformation.Elements.Title).toBeVisible();
    await expect(adminPageManager.generalInformation.Elements.Name).toHaveValue(cosName.toLowerCase());
    await expect(adminPageManager.generalInformation.Elements.Description).toHaveValue(cosDescription);
    await expect(adminPageManager.generalInformation.Elements.Notes).toHaveText(cosNotes);
  });

  test("ATC05-02-04. Update COS @AdminTests", async ({ adminPageManager, adminApiManager }, testInfo) => { 
    const cosName = BaseTest.getUniquePrefix(testInfo) + " Autotest COS"
    const cosDescription = BaseTest.getUniquePrefix(testInfo) + " Autotest Description"
    const cosNotes = BaseTest.getUniquePrefix(testInfo) + " Autotest Notes"

    await adminApiManager.cosApi.createCos(cosName, cosDescription, cosNotes);

    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List page should be opened').toBeVisible();

    await adminPageManager.cosList.Elements.ColumnCell(cosName).click();
    await expect(adminPageManager.generalInformation.Elements.Title, "General Information page should be opened").toBeVisible();

    await adminPageManager.generalInformation.editCos(`${cosName} new`, `${cosDescription} new`, `${cosNotes} new`);//fails here

    await expect(adminPageManager.generalInformation.Elements.Name).toHaveValue(`${cosName} new`);
    await expect(adminPageManager.generalInformation.Elements.Description).toHaveValue(`${cosDescription} new`);
    await expect(adminPageManager.generalInformation.Elements.Notes).toHaveText(`${cosNotes} new`);
  });

  test("ATC05-02-05. Delete COS @AdminTests", async ({ adminPageManager, adminApiManager }, testInfo) => { 
    const cosName = BaseTest.getUniquePrefix(testInfo) + " Autotest COS"
    const cosDescription = BaseTest.getUniquePrefix(testInfo) + " Autotest Description"
    const cosNotes = BaseTest.getUniquePrefix(testInfo) + " Autotest Notes"

    await adminApiManager.cosApi.createCos(cosName, cosDescription, cosNotes);

    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List page should be opened').toBeVisible();

    await adminPageManager.cosList.Elements.ColumnCell(cosName).click();
    await expect(adminPageManager.generalInformation.Elements.Title, "General Information page should be opened").toBeVisible();

    await adminPageManager.generalInformation.Buttons.Delete.click();//fails here
    await adminPageManager.deleteCosModal.Buttons.Confirm.click();

    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.itemDeleted(cosName));
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List page should be opened').toBeVisible();
    await expect(adminPageManager.cosList.Elements.ColumnCell(cosName)).not.toBeVisible();
  });

  test("ATC05-02-06. Change COS default toggle states @AdminTests", async ({ adminPageManager, adminApiManager }, testInfo) => { 
    test.fail(true, "No Allow Access to Files toggle in COS Settings");
    const cosName = BaseTest.getUniquePrefix(testInfo) + " Autotest COS"
    const cosDescription = BaseTest.getUniquePrefix(testInfo) + " Autotest Description"
    const cosNotes = BaseTest.getUniquePrefix(testInfo) + " Autotest Notes"

    await adminApiManager.cosApi.createCos(cosName, cosDescription, cosNotes);

    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List page should be opened').toBeVisible();

    await adminPageManager.classOfServiceSideMenu.SelectCOS(cosName.toLocaleLowerCase());
    await expect(adminPageManager.generalInformation.Elements.Title, "General Information page should be opened").toBeVisible();
    
    await adminPageManager.classOfServiceSideMenu.SideMenu.Features.click();
    await expect(adminPageManager.features.Elements.Title,"Feature page should be opened").toBeVisible();
    
    await adminPageManager.features.checkDefaultToggleStates();
  });

  test("ATC05-02-07. Change COS toggle states @AdminTests", async ({ adminPageManager, adminApiManager }, testInfo) => { 
    test.fail(true, "No Allow Access to Files toggle in COS Settings");
    const cosName = BaseTest.getUniquePrefix(testInfo) + " Autotest COS"
    const cosDescription = BaseTest.getUniquePrefix(testInfo) + " Autotest Description"
    const cosNotes = BaseTest.getUniquePrefix(testInfo) + " Autotest Notes"

    const id = await adminApiManager.cosApi.createCos(cosName, cosDescription, cosNotes);

    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List page should be opened').toBeVisible();
    
    await adminPageManager.classOfServiceSideMenu.SelectCOS(cosName.toLocaleLowerCase());
    await expect(adminPageManager.generalInformation.Elements.Title, "General Information page should be opened").toBeVisible();
    
    await adminPageManager.classOfServiceSideMenu.SideMenu.Features.click();
    await expect(adminPageManager.features.Elements.Title,"Feature page should be opened").toBeVisible();
    
    await adminPageManager.features.changeToggleStates();
    await adminPageManager.features.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changesSavedSucessfully);

    await adminPageManager.features.checkToggleStatesAfterChange();
  });

  test("ATC05-02-08. Server Pools. Verify header titles should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.ServerPools.click();

    await expect(adminPageManager.serverPools.Elements.Title, "Server Pools header title should be visible").toBeVisible();
    await expect(adminPageManager.serverPools.Elements.GeneralOptionsTitle, "General Options header title should be visible").toBeVisible();
  });

  test("ATC05-02-09. Server Pools. Verify Limit server pool toggle should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.ServerPools.click();

    await expect(adminPageManager.serverPools.Toggles.LimitServerPool, "Limit server pool toggle should be visible").toBeVisible();
  });

  test("ATC05-02-10. Server Pools. Verify search server input should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.ServerPools.click();

    await expect(adminPageManager.serverPools.Inputs.SearchServer, "Search server input should be visible").toBeVisible();
  });

  test("ATC05-02-11. Server Pools. Verify Enable and Disable buttons should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.ServerPools.click();

    await expect(adminPageManager.serverPools.Buttons.Enable, "Enable button should be visible").toBeVisible();
    await expect(adminPageManager.serverPools.Buttons.Disable, "Disable button should be visible").toBeVisible();
  });

  test("ATC05-02-12. Server Pools. Verify Server Pools table should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.ServerPools.click();

    await expect(adminPageManager.serverPools.Tables.ServerPoolsTable, "Server Pools table should be visible").toBeVisible();
  });

  test("ATC05-02-13. Advanced. Verify header titles should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Advanced.click();

    await expect(adminPageManager.advancedCOS.Elements.Title, "Advanced header title should be visible").toBeVisible();
  });

  test("ATC05-02-14. Advanced. Verify default toggle states @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Advanced.click();

    await adminPageManager.advancedCOS.checkDefaultToggleStates();
  });

  test("ATC05-02-15. Advanced. Verify inputs are not empty by default @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Advanced.click();

    await adminPageManager.advancedCOS.checkInputsNotEmpty();
  });

  test("ATC05-02-16. Advanced. Verify Failed Login Policy inputs are disabled by default @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Advanced.click();

    await adminPageManager.advancedCOS.checkInputsDisabled();
  });

  test("ATC05-02-17. Advanced. Verify Failed Login Policy dropdowns should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Advanced.click();

    await adminPageManager.advancedCOS.checkDropdownsVisible();
  });

  test("ATC05-02-18. Preferences. Verify section titles should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await expect(adminPageManager.preferencesCOS.Elements.Title, "Preferences header title should be visible").toBeVisible();
    await adminPageManager.preferencesCOS.checkSectionTitlesVisibility();
  });

  test("ATC05-02-19. Preferences. Verify default toggle states @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.checkDefaultToggleStates();
  });

  test("ATC05-02-20. Preferences. Verify default dropdown values @AdminTests", async ({ adminPageManager }) => {
    test.fixme(true, CosPreferenceDefaultsDiffer);
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.checkDefaultDropdownValues();
  });

  test("ATC05-02-21. Preferences. Verify default input values @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.checkDefaultInputValues();
  });

  test("ATC05-02-22. Preferences. Save and Cancel buttons should appear after changing a setting @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Toggles.SaveToSent.click();
    await expect(adminPageManager.preferencesCOS.Buttons.Save, "Save button should be visible after changes").toBeVisible();
    await expect(adminPageManager.preferencesCOS.Buttons.Cancel, "Cancel button should be visible after changes").toBeVisible();
  });

  test("ATC05-02-23. Preferences. Verify dropdown lists should be opened @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.checkDropdownListsOpen();
  });

  test("ATC05-02-24. Preferences. Toggle state should be changed after click @AdminTests", async ({ adminPageManager, adminApiManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Toggles.SaveToSent.click();
    await adminPageManager.preferencesCOS.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changesSavedSucessfully);
    await expect(adminPageManager.preferencesCOS.Toggles.SaveToSent, "Toggle should be off").not.toBeChecked();
    await adminApiManager.cosApi.enableCosToggle(defaultCos, adminApiManager.cosApi.CosToggles.SaveToSent);
  });

  test("ATC05-02-25. Preferences. Cancel should revert toggle state @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Toggles.SaveToSent.click();
    await adminPageManager.preferencesCOS.Buttons.Cancel.click();
    await expect(adminPageManager.preferencesCOS.Toggles.SaveToSent, "Toggle should be on").toBeChecked();
    await expect(adminPageManager.preferencesCOS.Buttons.Save, "Save should be hidden").toBeHidden();
    await expect(adminPageManager.preferencesCOS.Buttons.Cancel, "Cancel should be hidden").toBeHidden();
  });

  test("ATC05-02-26. Preferences. Save and Cancel buttons should be hidden after toggle is returned to initial state @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Toggles.ViewMailAsHtml.click();
    await adminPageManager.preferencesCOS.Toggles.ViewMailAsHtml.click();
    await expect(adminPageManager.preferencesCOS.Toggles.ViewMailAsHtml, "Toggle should be on").toBeChecked();
    await expect(adminPageManager.preferencesCOS.Buttons.Save, "Save should be hidden").toBeHidden();
    await expect(adminPageManager.preferencesCOS.Buttons.Cancel, "Cancel should be hidden").toBeHidden();
  });

  test("ATC05-02-27. Preferences. Cancel should revert dropdown value @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Dropdowns.DisplayBy.click();
    await adminPageManager.preferencesCOS.Elements.DropdownOption("Message").click();
    await adminPageManager.preferencesCOS.Buttons.Cancel.click();
    await expect(adminPageManager.preferencesCOS.Dropdowns.DisplayBy, "Value should be reverted").toHaveText("Conversation");
  });

  test("ATC05-02-28. Preferences. Letters should not be entered into Maximum attachment size input @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Inputs.MaxAttachmentSize.pressSequentially("abc");
    await expect(adminPageManager.preferencesCOS.Inputs.MaxAttachmentSize, "Letters should not be entered").toHaveValue("2147483648");
  });

  test("ATC05-02-29. Preferences. Unsaved toggle change should not be kept after leaving the tab @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await adminPageManager.classOfServiceSideMenu.SelectCOS(defaultCos);
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await adminPageManager.preferencesCOS.Toggles.AutoAddContacts.click();
    await adminPageManager.classOfServiceSideMenu.SideMenu.Advanced.click();
    await expect(adminPageManager.advancedCOS.Elements.Title, "Advanced should be opened").toBeVisible();
    await adminPageManager.classOfServiceSideMenu.SideMenu.Preferences.click();
    await expect(adminPageManager.preferencesCOS.Toggles.AutoAddContacts, "Toggle should be on").toBeChecked();
  });
});
