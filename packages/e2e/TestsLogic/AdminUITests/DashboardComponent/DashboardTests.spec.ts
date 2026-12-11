import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {adminSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/AdminSideMenu';
import {dashboard} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Dashboard/Dashboard';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {domainsDistributionList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/domainsDistributionList';
import {createAccountWizardModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/CreateAccountWizardModal';
import {notifications as notificationsScreen} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Notifications/Notifications';
import {serversList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/ServersList';
import {adminSuite, smokeSuite} from '../../allure';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'dashboard');
    await use(adminPage);
  },
});

test.describe('Admin. Dashboard tests. @AdminTests', () => {
  const surname = 'kushwaha';
  const name = 'vikas$';

  test.beforeEach(() => {
    adminSuite('dashboard');
  });

  test('ATC01-01-01. Open Dashboard Tab. All fields should be visible. @smoke @AdminTests', async ({adminPage}) => {
    smokeSuite();
    const dash = dashboard(adminPage);
    await expect(dash.welcomeMessage).toBeVisible();
    await expect(dash.quickAccess).toBeVisible();
    await expect(dash.yourNotifications).toBeVisible();
    await expect(dash.serversList).toBeVisible();
  });

  test('ATC01-01-02. Open Accounts list via Quick Access. Account list should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.openQuickAccess(dash.openAccountsButton);
    await expect(dash.openAccountsButton).not.toBeVisible();
    await expect(domainsAccountsList(adminPage).title).toBeVisible();
  });

  test('ATC01-01-03. Open Distribution list via Quick Access. Distribution list should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.openQuickAccess(dash.openMailingListButton);
    await expect(dash.openMailingListButton).not.toBeVisible();
    await expect(domainsDistributionList(adminPage).title).toBeVisible();
  });

  test('ATC01-01-04. Open notifications using the "GO TO NOTIFICATION" button. Notifications tab should be visible @AdminTests', async ({adminPage}) => {
    await dashboard(adminPage).goToNotificationButton.click();
    await expect(notificationsScreen(adminPage).notificationsList).toBeVisible();
  });

  test('ATC01-01-05. Open servers list using the "GO TO MAILSTORES SERVERS LIST" button. Servers List tab should be visible @AdminTests', async ({adminPage}) => {
    await dashboard(adminPage).goToMailstoresServersListButton.click();
    await expect(serversList(adminPage).searchField).toBeVisible();
  });

  test('ATC01-01-06. Open information tab using the "INFORMATION" button. Information tab should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.informationButton.click();
    await expect(dash.selectedInformationButton).toBeVisible();
  });

  test('ATC01-01-07. Open warning tab using the "WARNING" button. Warning tab should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.warningButton.click();
    await expect(dash.selectedWarningButton).toBeVisible();
  });

  test('ATC01-01-08. Open Error tab using the "ERROR" button. Error tab should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.errorButton.click();
    await expect(dash.selectedErrorButton).toBeVisible();
  });

  test('ATC01-01-09. Open All tab using the "ALL" button. All tab should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.informationButton.click();
    await dash.allButton.click();
    await expect(dash.selectedAllButton).toBeVisible();
  });

  test('ATC01-01-10. The automatic generation of an email username with invalid characters. Error message should be visible @AdminTests', async ({adminPage}) => {
    const dash = dashboard(adminPage);
    await dash.openQuickAccess(dash.openAccountsButton);
    await domainsAccountsList(adminPage).createAccountButton.click();
    const wizard = createAccountWizardModal(adminPage);
    await wizard.surnameInput.fill(surname);
    await wizard.nameInput.fill(name);
    await expect(wizard.errorMessage, 'Error message is not visible').toBeVisible();
  });

  test('ATC01-01-11. Expand the side menu using the chevron. The extended menu should be visible @AdminTests', async ({adminPage}) => {
    await dashboard(adminPage).chevronLeft.click();
    await expect(adminSideMenu(adminPage).domainsLabel).toBeVisible();
  });
});
