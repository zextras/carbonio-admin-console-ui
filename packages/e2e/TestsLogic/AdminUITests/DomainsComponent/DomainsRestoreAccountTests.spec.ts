import {expect, type Page} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {domainsRestoreAccountList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsRestoreAccountList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {test as base} from '../../fixtures';

type BackupAccount = {
  id: string;
  name: string;
  serverName: string;
  status: string;
  creationTimestamp: number;
  deletedTimestamp: number;
};

const GET_BACKUP_ACCOUNTS = /\/zextras_admin\/backup\/getBackupAccounts\?/;
const RESTORE_ACCOUNT = /\/zextras_admin\/backup\/doRestoreOnNewAccount\?/;

function backupAccount(localPart: string): BackupAccount {
  return {
    id: `e2e-${localPart}`,
    name: `${localPart}@e2e.example.com`,
    serverName: 'e2e-server',
    status: 'Deleted',
    creationTimestamp: Date.UTC(2025, 0, 10, 12),
    deletedTimestamp: Date.UTC(2026, 0, 10, 12),
  };
}

const THREE_ACCOUNTS = ['alice', 'bob', 'carol'].map(backupAccount);
const FIFTEEN_ACCOUNTS = Array.from({length: 15}, (_, index) =>
  backupAccount(`user${String(index + 1).padStart(2, '0')}`),
);

// The deleted accounts a server lists depend on its backup and on what was deleted on it, so the browser
// answers the list (packages/ui-shared/src/services/backup-account-service.ts) with known ones, filtered and
// paged like the server does. The restore of an account that does not exist is answered here too.
async function answerWithKnownBackupAccounts(page: Page, accounts: Array<BackupAccount>): Promise<void> {
  await page.route(GET_BACKUP_ACCOUNTS, async (route) => {
    const params = new URL(route.request().url()).searchParams;
    const pageIndex = Number(params.get('page'));
    const pageSize = Number(params.get('pageSize'));
    const matching = accounts.filter(({name}) => name.includes(params.get('filter') ?? ''));
    await route.fulfill({
      json: {
        accounts: matching.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
        maxPage: Math.ceil(matching.length / pageSize),
      },
    });
  });
  await page.route(RESTORE_ACCOUNT, (route) => route.fulfill({json: {operationId: 'e2e-operation', status: 200}}));
}

function isListRequest(url: string, expected: {filter: string; pageSize: string}): boolean {
  const params = new URL(url).searchParams;
  return (
    GET_BACKUP_ACCOUNTS.test(url) &&
    params.get('filter') === expected.filter &&
    params.get('pageSize') === expected.pageSize
  );
}

// An object, because Playwright reads a bare array of objects in test.use as [value, options].
const test = base.extend<{backup: {accounts: Array<BackupAccount>}}>({
  backup: [{accounts: THREE_ACCOUNTS}, {option: true}],
  adminPage: async ({adminPage, server, backup}, use) => {
    await answerWithKnownBackupAccounts(adminPage, backup.accounts);
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.restoreAccountItem.click();
    // The screen before this one has a table with the same pagination controls.
    await expect(domainsRestoreAccountList(adminPage).accountRow(backup.accounts[0].name)).toBeVisible();
    await use(adminPage);
  },
});

test.describe('Admin. Domains Restore Account tests.', () => {
  test('ATC02-04-16. Search after selecting an account. The account should stay selected', async ({adminPage}) => {
    const list = domainsRestoreAccountList(adminPage);
    await list.accountRow('alice').click();
    await expect(list.accountCheckbox('alice')).toBeChecked();

    await list.filterAccountList.fill('alice');
    await expect(list.accountRow('bob'), 'The search should have run').toBeHidden();

    await expect(list.nextButton, 'The wizard should still hold the account').toBeEnabled();
    await expect(list.accountCheckbox('alice'), 'The held account should be shown as selected').toBeChecked();
  });

  test('ATC02-04-17. Open a list of three accounts. The footer should count three results', async ({adminPage}) => {
    const list = domainsRestoreAccountList(adminPage);
    await expect(list.accountRow('carol')).toBeVisible();

    await expect(list.footerText('3 results')).toBeVisible();
  });

  test.describe('More accounts than a page', () => {
    test.use({backup: {accounts: FIFTEEN_ACCOUNTS}});

    test('ATC02-04-18. Open the last page. The footer should count the accounts it shows', async ({adminPage}) => {
      const list = domainsRestoreAccountList(adminPage);
      await list.nextPageButton.click();
      await expect(list.accountRow('user15')).toBeVisible();

      await expect(list.footerText('11–15 of 15')).toBeVisible();
    });

    test('ATC02-04-19. Reduce the rows per page. The pagination should stay while the page loads', async ({
      adminPage,
    }) => {
      const list = domainsRestoreAccountList(adminPage);
      await list.rowsPerPageSelect.selectOption('25');
      await expect(list.accountRow('user15')).toBeVisible();
      // A search of its own: without it the console shows the ten rows it loaded first, from its cache.
      const searched = adminPage.waitForResponse((response) =>
        isListRequest(response.url(), {filter: 'user', pageSize: '25'}),
      );
      await list.filterAccountList.fill('user');
      await searched;

      // Never answered, so the page stays loading for the checks below.
      const isHeld = (url: URL) => isListRequest(url.href, {filter: 'user', pageSize: '10'});
      await adminPage.route(isHeld, () => {});
      const held = adminPage.waitForRequest((request) => isHeld(new URL(request.url())));
      await list.rowsPerPageSelect.selectOption('10');
      await held;

      await expect(list.accountRow('user15'), 'The previous rows should still be shown').toBeVisible();
      await expect(list.rowsPerPageSelect).toHaveValue('10');
    });
  });

  test('ATC02-04-20. Configure a restore, then go back and pick another account. It should be restored with the default configuration', async ({
    adminPage,
    server,
  }) => {
    const list = domainsRestoreAccountList(adminPage);
    await list.accountRow('alice').click();
    await list.nextButton.click();
    await list.selectTodayAsRestoreDate();
    await list.applyHsmSwitch.click();
    await expect(list.applyHsmSwitch).toBeChecked();
    await list.backButton.click();

    await list.accountRow('bob').click();
    await list.nextButton.click();
    await expect(list.configEmailAddress).toHaveValue('bob@e2e.example.com');
    await list.selectEmailAddressAndDomain('bob', server.domain);
    await list.nextButton.click();
    const restoreRequest = adminPage.waitForRequest(RESTORE_ACCOUNT);
    await clickAndAwaitNotification(adminPage, list.restoreAccountButton, notifications.accountRestoreQueued);

    expect((await restoreRequest).postDataJSON(), 'Nothing was configured for bob').toEqual({
      srcAccountName: 'e2e-bob',
      dstAccountName: `bob@${server.domain}`,
      obeyHSM: false,
    });
  });
});
