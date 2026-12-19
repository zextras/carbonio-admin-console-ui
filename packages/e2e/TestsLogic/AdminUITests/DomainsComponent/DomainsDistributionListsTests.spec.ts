import { expect } from '@playwright/test';
import {
  clickAndAwaitNotification,
  openAdminTab,
} from '../../../ApplicationLogic/Admin/adminActions';
import { accountApi } from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import { deleteAdminApi } from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import { domainsDistributionList } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/domainsDistributionList';
import { domainsSideMenu } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import { notifications } from '../../../ApplicationLogic/Application/appData/appConstants';
import { test as base } from '../../fixtures';
import { specialUsers } from '../../specialUsers';
import { uniquePrefix } from '../../uniquePrefix';

const test = base.extend({
  adminPage: async ({ adminPage, server }, use) => {
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.distributionListsItem.click();
    await domainsDistributionList(adminPage).addDistributionListButton.click();
    await use(adminPage);
  },
});

test.describe('Admin. Domains. Distribution Lists tests. @AdminTests', () => {
  let listName: string;
  let listEmail: string;

  test.beforeEach(({ server }, testInfo) => {
    listName = 'dl' + uniquePrefix(testInfo);
    listEmail = `${listName}@${server.domain}`;
  });

  test.afterEach(async ({ adminPage, server }) => {
    const id = await accountApi(adminPage, server.domain).getDistributionListId(listEmail);
    await deleteAdminApi(adminPage, server).deleteDistributionList(id);
  });

  test('ATC02-10-01. New Distribution List. Title and steps should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await expect(dl.newDistributionListTitle, 'Title should be visible').toBeVisible();
    await expect
      .soft(dl.distributionListsTab, 'Distribution Lists step should be visible')
      .toBeVisible();
    await expect.soft(dl.membersTab, 'Members step should be visible').toBeVisible();
    await expect.soft(dl.settingsTab, 'Settings step should be visible').toBeVisible();
    await expect.soft(dl.createTab, 'Create step should be visible').toBeVisible();
  });

  test('ATC02-10-02. New Distribution List. Cancel, Next and Close buttons should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await expect.soft(dl.cancelButton, 'Cancel button should be visible').toBeVisible();
    await expect.soft(dl.nextButton, 'Next button should be visible').toBeVisible();
    await expect.soft(dl.closeButton, 'Close button should be visible').toBeVisible();
  });

  test('ATC02-10-03. Distribution Lists step. Inputs should be visible @AdminTests @shallow', async ({
    adminPage,
    server,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.checkInputsVisibility();
    await expect(dl.selectedDomain, 'Selected domain should be shown').toHaveText(server.domain);
  });

  test('ATC02-10-04. Distribution Lists step. Dynamic Mode toggle should be disabled by default @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await expect(
      domainsDistributionList(adminPage).dynamicModeSwitch,
      'Dynamic Mode should be off',
    ).not.toBeChecked();
  });

  test('ATC02-10-05. Members step. Input and table should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await expect.soft(dl.accountInput, 'Account input should be visible').toBeVisible();
    await expect.soft(dl.accountsTable, 'Accounts table should be visible').toBeVisible();
  });

  test('ATC02-10-06. Members step. Buttons default state @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await expect.soft(dl.addButton, 'Add button should be disabled').toBeDisabled();
    await expect.soft(dl.deleteButton, 'Delete button should be disabled').toBeDisabled();
    await expect.soft(dl.backButton, 'Back button should be visible').toBeVisible();
  });

  test('ATC02-10-07. Settings step. Toggles default state @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await dl.nextButton.click();
    await dl.checkSettingsDefaultToggleStates();
  });

  test('ATC02-10-08. Settings step. Inputs should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await dl.nextButton.click();
    await expect.soft(dl.accountInput, 'Owner input should be visible').toBeVisible();
    await expect.soft(dl.allowedSenderInput, 'Sender input should be visible').toBeVisible();
  });

  test('ATC02-10-09. Settings step. Add and Delete buttons should be disabled by default @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await dl.nextButton.click();
    await expect.soft(dl.addOwnerButton, 'Owner Add should be disabled').toBeDisabled();
    await expect.soft(dl.deleteOwnerButton, 'Owner Delete should be disabled').toBeDisabled();
    await expect.soft(dl.addAllowedSenderButton, 'Sender Add should be disabled').toBeDisabled();
    await expect
      .soft(dl.deleteAllowedSenderButton, 'Sender Delete should be disabled')
      .toBeDisabled();
  });

  test('ATC02-10-10. Settings step. Who can send mails dropdown should be visible and open @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await dl.nextButton.click();
    await expect(dl.whoCanSendMailsDropdown, 'Dropdown should be visible').toBeVisible();
    await dl.whoCanSendMailsDropdown.click();
    await expect(dl.dropdownList, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC02-10-11. Create step. Summary and Create button should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.nextButton.click();
    await dl.nextButton.click();
    await dl.nextButton.click();
    await dl.checkLabelsVisibility();
    await expect.soft(dl.createButton, 'Create button should be visible').toBeVisible();
  });

  test('ATC02-10-12. New Distribution List. Close button closes the panel @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.closeButton.click();
    await expect(dl.modal, 'Modal should be closed').not.toBeVisible();
  });

  test('ATC02-10-13. New Distribution List. Cancel button closes the panel @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.cancelButton.click();
    await expect(dl.modal, 'Modal should be closed').not.toBeVisible();
  });

  test('ATC02-10-14. Distribution Lists step. Enable Dynamic Mode. Distribution List URL input should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.dynamicModeSwitch.click();
    await expect(dl.memberUrlInput, 'URL input should be visible').toBeVisible();
  });

  test('ATC02-10-15. Create distribution list with a member. Distribution list should be visible in the list @AdminTests', async ({
    adminPage,
  }) => {
    const dl = domainsDistributionList(adminPage);
    await dl.displayNameInput.fill(listName);
    await dl.listNameInput.fill(listName);
    await dl.nextButton.click();
    await dl.accountInput.fill(specialUsers.distributionListMember);
    await dl.addButton.click();
    await dl.nextButton.click();
    await dl.nextButton.click();
    await clickAndAwaitNotification(
      adminPage,
      dl.createButton,
      notifications.namedItemCreated(listEmail),
    );
    await expect(dl.distributionListInTable(listEmail), 'List should be visible').toBeVisible();
  });
});
