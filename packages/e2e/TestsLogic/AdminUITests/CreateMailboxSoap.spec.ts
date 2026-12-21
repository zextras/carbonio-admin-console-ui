import {expect} from '@playwright/test';
import {accountApi} from '../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {deleteAdminApi} from '../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import projectsData from '../../TestData/PlaywrightProjectsData.json';
import {test} from '../fixtures';
import {uniquePrefix} from '../uniquePrefix';

test.describe('Admin. Создание почтового ящика через SOAP @AdminTests', () => {
  let accountIdsToDelete: Array<string> = [];
  let domain: string;
  let password: string;
  let accountName: string;

  test.beforeEach(({server}, testInfo) => {
    accountIdsToDelete = [];
    domain = server.domain || projectsData.domain.QA;
    password = 'TestPassword123';
    accountName = `soap${uniquePrefix(testInfo)}@${domain}`;
  });

  test.afterEach(async ({adminPage, server}) => {
    if (accountIdsToDelete.length) {
      await deleteAdminApi(adminPage, server).deleteAccount(accountIdsToDelete);
    }
  });

  test('ATC02-08-01. Create a new mailbox via Admin SOAP @AdminTests', async ({adminPage, server}) => {
    const created = await accountApi(adminPage, server.domain).createAccount(accountName, password);
    // Registered for the afterEach before any check, so a failed check does not leave the account behind.
    accountIdsToDelete.push(created.id);
    expect(created.name).toBe(accountName);
    expect(created.id).toBeTruthy();
  });

  test('ATC02-08-02. Change the status of a mailbox via Admin SOAP @AdminTests', async ({adminPage, server}) => {
    const api = accountApi(adminPage, server.domain);
    const created = await api.createAccount(accountName, password);
    accountIdsToDelete.push(created.id);
    expect.soft(created.name).toBe(accountName);
    expect.soft(created.id).toBeTruthy();
    const statusBefore = await api.getAccountStatus(created.name);
    expect.soft(statusBefore).toBe('active');
    await api.setAccountStatus(created.id, 'closed');
    await expect.poll(() => api.getAccountStatus(created.name)).toBe('closed');
  });

  test('ATC02-08-03. Validate SOAP WSDL @AdminTests', async ({adminPage}) => {
    const response = await adminPage.request.get('/service/wsdl/ZimbraAdminService.wsdl');
    expect(response.status()).toBe(200);
    const text = await response.text();
    expect.soft(text.trim().startsWith('<?xml')).toBeTruthy();
    expect.soft(text).toContain('<wsdl:definitions');
    expect.soft(text).toContain('</wsdl:definitions>');
    expect.soft(text).toContain('CreateAccountRequest');
    expect.soft(text).toContain('ModifyAccountRequest');
  });
});
