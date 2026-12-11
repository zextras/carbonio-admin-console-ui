import {test, BaseTest} from '../../BaseTest';
import {expect} from '@playwright/test';

test.describe('Admin. Dashboard tests. @AdminTests', async () => {
  const surname = 'kushwaha';
  const name = 'vikas$';
  test.beforeEach(async ({adminPageManager}) => {
    BaseTest.setAdminSuite.dashboard();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Dashboard);
  });

  test.afterEach(async ({adminPage}) => {
    await adminPage.close();
  });

  test('ATC01-01-01. Open Dashboard Tab. All fields should be visible. @smoke @AdminTests', async ({adminPageManager}) => {
    BaseTest.setSuite.smoke();
    await expect(adminPageManager.dashboard.Fields.WelcomeMessage).toBeVisible();
    await expect(adminPageManager.dashboard.Fields.QuickAccess).toBeVisible();
    await expect(adminPageManager.dashboard.Fields.YourNotifications).toBeVisible();
    await expect(adminPageManager.dashboard.Fields.ServersList).toBeVisible();
  });

  test('ATC01-01-02. Open Accounts list via Quick Access. Account list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.OpenQuickAccess(adminPageManager.dashboard.Buttons.OpenAccounts);
    await expect(adminPageManager.dashboard.Buttons.OpenAccounts).not.toBeVisible();
    await expect(adminPageManager.domainsAccountsList.Elements.Title).toBeVisible();
  });

  test('ATC01-01-03. Open Distribution list via Quick Access. Distribution list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.OpenQuickAccess(adminPageManager.dashboard.Buttons.OpenMailingList);
    await expect(adminPageManager.dashboard.Buttons.OpenMailingList).not.toBeVisible();
    await expect(adminPageManager.domainsDistributionList.Elements.Title).toBeVisible();
  });

  test('ATC01-01-04. Open notifications using the "GO TO NOTIFICATION" button. Notifications tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Buttons.GoToNotification.click();
    await expect(adminPageManager.notifications.Elements.NotifictionsList).toBeVisible();
  });

  test('ATC01-01-05. Open servers list using the "GO TO MAILSTORES SERVERS LIST" button. Servers List tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Buttons.GoToMailstoresServersList.click();
    await expect(adminPageManager.serversList.Elements.SearchField).toBeVisible();
  });

  test('ATC01-01-06. Open information tab using the "INFORMATION" button. Information tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Buttons.Information.click();
    await expect(adminPageManager.dashboard.Buttons.SelectedInformation).toBeVisible();
  });

  test('ATC01-01-07. Open warning tab using the "WARNING" button. Warning tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Buttons.Warning.click();
    await expect(adminPageManager.dashboard.Buttons.SelectedWarning).toBeVisible();
  });

  test('ATC01-01-08. Open Error tab using the "ERROR" button. Error tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Buttons.Error.click();
    await expect(adminPageManager.dashboard.Buttons.SelectedError).toBeVisible();
  });

  test('ATC01-01-09. Open All tab using the "ALL" button. All tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Buttons.Information.click();
    await adminPageManager.dashboard.Buttons.All.click();
    await expect(adminPageManager.dashboard.Buttons.SelectedAll).toBeVisible();
  });

  test('ATC01-01-10. The automatic generation of an email username with invalid characters. Error message should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.OpenQuickAccess(adminPageManager.dashboard.Buttons.OpenAccounts);
    await adminPageManager.domainsAccountsList.Buttons.CreateAccount.click();
    await adminPageManager.createAccountWizardModal.Elements.SurnameInput.fill(surname);
    await adminPageManager.createAccountWizardModal.Elements.NameInput.fill(name);
    await expect(adminPageManager.createAccountWizardModal.Elements.ErrorMessage, 'Error message is not visible').toBeVisible();
  });

  test('ATC01-01-11. Expand the side menu using the chevron. The extended menu should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.dashboard.Chevrons.ChevronLeft.click();
    await expect(adminPageManager.adminSideMenu.SideMenuLabels.Domains).toBeVisible();
  });
});
