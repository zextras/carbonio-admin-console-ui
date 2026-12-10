import {expect} from '@playwright/test';
import {BaseTest, test} from '../../BaseTest';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {specialUsers} from '../../specialUsers';

test.describe('Admin. Domains. Distribution Lists tests. @AdminTests', async () => {
  let listName: string;
  let listEmail: string;

  test.beforeEach(async ({adminPageManager}) => {
    BaseTest.setAdminSuite.domains();
    listName = 'dl' + Date.now().toString().slice(-6);
    listEmail = `${listName}@${BaseTest.domain}`;
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.DistributionLists.click();
    await adminPageManager.domainsDistributionList.Buttons.AddDistributionList.click();
  });

  test.afterEach(async ({adminPage, adminApiManager}) => {
    await adminApiManager.deleteAdminAPI.DeleteDistributionList(await adminApiManager.accountAPI.getDistributionListId(listEmail));
    await adminPage.close();
  });

  test('ATC02-10-01. New Distribution List. Title and steps should be visible @AdminTests', async ({adminPageManager}) => {
    await expect(adminPageManager.domainsDistributionList.Elements.NewDistributionListTitle, 'Title should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Tabs.DistributionLists, 'Distribution Lists step should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Tabs.Members, 'Members step should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Tabs.Settings, 'Settings step should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Tabs.Create, 'Create step should be visible').toBeVisible();
  });

  test('ATC02-10-02. New Distribution List. Cancel, Next and Close buttons should be visible @AdminTests', async ({adminPageManager}) => {
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Cancel, 'Cancel button should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Next, 'Next button should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Close, 'Close button should be visible').toBeVisible();
  });

  test('ATC02-10-03. Distribution Lists step. Inputs should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.checkInputsVisibility();
    await expect(adminPageManager.domainsDistributionList.Elements.SelectedDomain, 'Selected domain should be shown').toHaveText(BaseTest.domain);
  });

  test('ATC02-10-04. Distribution Lists step. Dynamic Mode toggle should be disabled by default @AdminTests', async ({adminPageManager}) => {
    await expect(adminPageManager.domainsDistributionList.Toggles.DynamicMode, 'Dynamic Mode should be off').not.toBeChecked();
  });

  test('ATC02-10-05. Members step. Input and table should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await expect.soft(adminPageManager.domainsDistributionList.Inputs.Account, 'Account input should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Elements.AccountsTable, 'Accounts table should be visible').toBeVisible();
  });

  test('ATC02-10-06. Members step. Buttons default state @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Add, 'Add button should be disabled').toBeDisabled();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Delete, 'Delete button should be disabled').toBeDisabled();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Back, 'Back button should be visible').toBeVisible();
  });

  test('ATC02-10-07. Settings step. Toggles default state @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.checkSettingsDefaultToggleStates();
  });

  test('ATC02-10-08. Settings step. Inputs should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await expect.soft(adminPageManager.domainsDistributionList.Inputs.Account, 'Owner input should be visible').toBeVisible();
    await expect.soft(adminPageManager.domainsDistributionList.Inputs.AllowedSender, 'Sender input should be visible').toBeVisible();
  });

  test('ATC02-10-09. Settings step. Add and Delete buttons should be disabled by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.AddOwner, 'Owner Add should be disabled').toBeDisabled();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.DeleteOwner, 'Owner Delete should be disabled').toBeDisabled();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.AddAllowedSender, 'Sender Add should be disabled').toBeDisabled();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.DeleteAllowedSender, 'Sender Delete should be disabled').toBeDisabled();
  });

  test('ATC02-10-10. Settings step. Who can send mails dropdown should be visible and open @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await expect(adminPageManager.domainsDistributionList.Dropdowns.WhoCanSendMails, 'Dropdown should be visible').toBeVisible();
    await adminPageManager.domainsDistributionList.Dropdowns.WhoCanSendMails.click();
    await expect(adminPageManager.domainsDistributionList.Containers.DropdownList, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC02-10-11. Create step. Summary and Create button should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.checkLabelsVisibility();
    await expect.soft(adminPageManager.domainsDistributionList.Buttons.Create, 'Create button should be visible').toBeVisible();
  });

  test('ATC02-10-12. New Distribution List. Close button closes the panel @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Close.click();
    await expect(adminPageManager.domainsDistributionList.Containers.Modal, 'Modal should be closed').not.toBeVisible();
  });

  test('ATC02-10-13. New Distribution List. Cancel button closes the panel @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Buttons.Cancel.click();
    await expect(adminPageManager.domainsDistributionList.Containers.Modal, 'Modal should be closed').not.toBeVisible();
  });

  test('ATC02-10-14. Distribution Lists step. Enable Dynamic Mode. Distribution List URL input should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Toggles.DynamicMode.click();
    await expect(adminPageManager.domainsDistributionList.Inputs.MemberUrl, 'URL input should be visible').toBeVisible();
  });

  test('ATC02-10-15. Create distribution list with a member. Distribution list should be visible in the list @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsDistributionList.Inputs.DisplayName.fill(listName);
    await adminPageManager.domainsDistributionList.Inputs.ListName.fill(listName);
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Inputs.Account.fill(specialUsers.distributionListMember);
    await adminPageManager.domainsDistributionList.Buttons.Add.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Next.click();
    await adminPageManager.domainsDistributionList.Buttons.Create.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.itemCreated(listEmail));
    await expect(adminPageManager.domainsDistributionList.Elements.DistributionListInTable(listEmail), 'List should be visible').toBeVisible();
  });
});
