import { expect, type Page } from '@playwright/test';
import { adminNotifications, openAdminTab } from '../../../ApplicationLogic/Admin/adminActions';
import { delegatesApi } from '../../../ApplicationLogic/Admin/AdminApiLogic/DelegatesAPI';
import { domainsAccountsList } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import { domainsSideMenu } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import { domainsUserNameModal } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsUserNameModal';
import { userNameDelegatesTab } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameDelegatesTab';
import { test as base } from '../../fixtures';
import { specialUsers } from '../../specialUsers';

const target = specialUsers.delegateUser;
const delegate = specialUsers.delegatedUser;
const otherDelegate = specialUsers.secondDelegatedUser;

const test = base.extend({
  adminPage: async ({ adminPage }, use) => {
    await openAdminTab(adminPage, 'domains');
    await use(adminPage);
  },
});

// Opens the Delegates tab of the target account, which loads the delegates the server has then.
async function openDelegatesTab(page: Page, domain: string) {
  const menu = domainsSideMenu(page);
  await menu.selectDomain(domain);
  await menu.accountsItem.click();
  await domainsAccountsList(page).chooseAccountName(target);
  await domainsUserNameModal(page).delegatesTab.click();
  return userNameDelegatesTab(page);
}

// The console sends every delegate change as one BatchRequest.
function batchSent(page: Page) {
  return page.waitForResponse((response) => response.url().endsWith('/BatchRequest'));
}

test.describe('Admin. Account delegates tests. @AdminTests', { lock: 'delegate-users' }, () => {
  // A failed run can leave grants behind: every test starts without delegates.
  test.beforeEach(async ({ adminPage }) => {
    await delegatesApi(adminPage).clearDelegates(target, [delegate, otherDelegate]);
  });

  test.afterEach(async ({ adminPage }) => {
    await delegatesApi(adminPage).clearDelegates(target, [delegate, otherDelegate]);
  });

  test('ATC02-11-01. Only the accounts still selected get the rights in the simplified view', async ({
    adminPage,
    server,
  }) => {
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.addAccountChip(delegate);
    await tab.addAccountChip(otherDelegate);
    await tab.removeLastAccountChip(otherDelegate);
    await tab.simplifiedRight('Read / Write').click();
    const sent = batchSent(adminPage);
    await tab.addWithSelectedRightsButton.click();
    await sent;

    const api = delegatesApi(adminPage);
    await expect
      .poll(() => api.getDelegateGrants(target, delegate), `${delegate} should get Read/Write`)
      .toEqual({ folderPerm: 'rwidx', sendRights: [] });
    expect(
      await api.getDelegateGrants(target, otherDelegate),
      `${otherDelegate} was removed from the selection and should get nothing`,
    ).toEqual({ folderPerm: undefined, sendRights: [] });
  });

  test('ATC02-11-02. Saving an unchanged delegate keeps its Read/Write and Send As rights', async ({
    adminPage,
    server,
  }) => {
    const api = delegatesApi(adminPage);
    await api.setDelegate(target, delegate, { folderPerm: 'rwidx', sendRights: ['sendAs'] });
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.openAdvancedView();
    await tab.advancedRow(delegate).click();
    await tab.editButton.click();
    await tab.nextButton.click();
    await tab.nextButton.click();
    await tab.wizardAddButton.click();
    await expect(
      tab.wizardTitle,
      'The wizard should close once the delegate is saved',
    ).toBeHidden();

    await expect
      .poll(
        () => api.getDelegateGrants(target, delegate),
        'The delegate should keep the rights it had',
      )
      .toEqual({ folderPerm: 'rwidx', sendRights: ['sendAs'] });
  });

  test('ATC02-11-03. EDIT is disabled while no delegate is selected', async ({
    adminPage,
    server,
  }) => {
    await delegatesApi(adminPage).setDelegate(target, delegate, {
      folderPerm: 'r',
      sendRights: [],
    });
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.openAdvancedView();
    await expect(tab.advancedRow(delegate), 'The delegate should be listed').toBeVisible();
    await expect(tab.removeButton, 'REMOVE should be disabled without a selection').toBeDisabled();
    await expect(tab.editButton, 'EDIT should be disabled without a selection').toBeDisabled();
  });

  test('ATC02-11-04. Removing a delegate clears the selection', async ({ adminPage, server }) => {
    const api = delegatesApi(adminPage);
    await api.setDelegate(target, delegate, { folderPerm: 'r', sendRights: [] });
    await api.setDelegate(target, otherDelegate, { folderPerm: 'r', sendRights: [] });
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.openAdvancedView();
    await tab.advancedRow(delegate).click();
    await expect(tab.removeButton, 'REMOVE should be enabled with a selection').toBeEnabled();
    await tab.removeButton.click();

    await expect(
      tab.advancedRow(delegate),
      'The removed delegate should leave the list',
    ).toBeHidden();
    await expect(tab.advancedRow(otherDelegate), 'The other delegate should stay').toBeVisible();
    await expect(tab.removeButton, 'REMOVE should be disabled: nothing is selected').toBeDisabled();
    await expect(tab.editButton, 'EDIT should be disabled: nothing is selected').toBeDisabled();
    expect(
      await api.getDelegateGrants(target, delegate),
      'The delegate should have no rights left',
    ).toEqual({
      folderPerm: undefined,
      sendRights: [],
    });
    expect(
      await api.getDelegateGrants(target, otherDelegate),
      'The other delegate should keep its rights',
    ).toEqual({
      folderPerm: 'r',
      sendRights: [],
    });
  });

  test('ATC02-11-05. Adding a send right in the simplified view is applied without errors', async ({
    adminPage,
    server,
  }) => {
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.addAccountChip(delegate);
    await tab.simplifiedRight('Send').click();
    const sent = batchSent(adminPage);
    await tab.addWithSelectedRightsButton.click();
    const body = JSON.stringify(await (await sent).json());

    expect(body, 'No request of the batch should fail').not.toContain('"Fault"');
    await expect(
      adminNotifications(adminPage).withText('Delegate created successfully'),
      'The console should confirm the rights were added',
    ).toBeVisible();
    await expect
      .poll(
        () => delegatesApi(adminPage).getDelegateGrants(target, delegate),
        `${delegate} should get Send As`,
      )
      .toEqual({ folderPerm: undefined, sendRights: ['sendAs'] });
  });

  test('ATC02-11-09. Several accounts can be picked from the suggestions in the simplified view', async ({
    adminPage,
    server,
  }) => {
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.pickAccountSuggestion(delegate);
    await tab.pickAccountSuggestion(otherDelegate);
    await tab.simplifiedRight('Read Only').click();
    const sent = batchSent(adminPage);
    await tab.addWithSelectedRightsButton.click();
    await sent;

    const api = delegatesApi(adminPage);
    for (const account of [delegate, otherDelegate]) {
      await expect
        .poll(() => api.getDelegateGrants(target, account), `${account} should get Read Only`)
        .toEqual({ folderPerm: 'r', sendRights: [] });
    }
  });

  test('ATC02-11-06. The wizard does not go on without a delegate', async ({
    adminPage,
    server,
  }) => {
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.openAdvancedView();
    await tab.addNewButton.click();
    await expect(tab.wizardTitle).toBeVisible();
    await expect(
      tab.nextButton,
      'NEXT should be disabled until a delegate is chosen',
    ).toBeDisabled();
  });

  test('ATC02-11-07. The wizard does not go on without a sending mode', async ({
    adminPage,
    server,
  }) => {
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.openAdvancedView();
    await tab.addNewButton.click();
    await tab.selectGrantee(delegate);
    await tab.nextButton.click();
    await tab.selectRights('Send Mails only (no access to folders)');
    await expect(tab.sendAsRadio).toBeVisible();
    await expect(
      tab.nextButton,
      'NEXT should be disabled until Send as or Send on Behalf of is chosen',
    ).toBeDisabled();
    await tab.sendAsRadio.click();
    await expect(
      tab.nextButton,
      'NEXT should be enabled once a sending mode is chosen',
    ).toBeEnabled();
  });

  test('ATC02-11-08. The wizard shares all folders unless the admin chooses otherwise', async ({
    adminPage,
    server,
  }) => {
    const tab = await openDelegatesTab(adminPage, server.domain);
    await tab.openAdvancedView();
    await tab.addNewButton.click();
    await tab.selectGrantee(delegate);
    await tab.nextButton.click();
    await tab.selectRights('Read Mails only (no rights to send mails)');
    await expect(tab.allFoldersRadio, 'All folders should be chosen by default').toBeChecked();
    await tab.nextButton.click();
    const sent = batchSent(adminPage);
    await tab.wizardAddButton.click();
    await sent;

    await expect
      .poll(
        () => delegatesApi(adminPage).getDelegateGrants(target, delegate),
        `${delegate} should read all folders`,
      )
      .toEqual({ folderPerm: 'r', sendRights: [] });
  });
});
