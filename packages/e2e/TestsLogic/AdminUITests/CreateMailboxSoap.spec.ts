import { expect } from '@playwright/test';
import { test, BaseTest } from '../BaseTest';

test.describe('Admin. Создание почтового ящика через SOAP @AdminTests', async () => {
  let accountIdsToDelete: string[] = [];
  let domain: string;
  let password: string;
  let accountName: string;

  test.beforeEach(async ({},testInfo) => {
    BaseTest.setAdminSuite.domains();
    accountIdsToDelete = [];
    domain = BaseTest.domain || BaseTest.playwrightProjectsData.domain.QA;
    password = 'TestPassword123';
    accountName = `soap${BaseTest.getUniquePrefix(testInfo)}@${domain}`;
  });

  test.afterEach(async ({ adminApiManager }) => {
    if (accountIdsToDelete.length) {
      await adminApiManager.deleteAdminAPI.DeleteAccount(accountIdsToDelete);
    }
  });

  test('ATC02-08-01. Create a new mailbox via Admin SOAP @AdminTests', async ({ adminApiManager }) => {
    const created = await adminApiManager.accountAPI.createAccount(accountName, password);
    expect(created.name).toBe(accountName);
    expect(created.id).toBeTruthy();
    accountIdsToDelete.push(created.id);
  });

  test('ATC02-08-02. Change the status of a mailbox via Admin SOAP @AdminTests', async ({ adminApiManager }) => {
    const created = await adminApiManager.accountAPI.createAccount(accountName, password);
    expect.soft(created.name).toBe(accountName);
    expect.soft(created.id).toBeTruthy();
    const statusBefore = await adminApiManager.accountAPI.getAccountStatus(created.name);
    expect.soft(statusBefore).toBe('active');
    await adminApiManager.accountAPI.setAccountStatus(created.id, 'closed');
    await expect.poll(() => adminApiManager.accountAPI.getAccountStatus(created.name)).toBe('closed');
    accountIdsToDelete.push(created.id);
  });

  test('ATC02-08-03. Validate SOAP WSDL @AdminTests', async ({ adminApiManager }) => {
    const wsdlUrl = `${BaseTest.baseAdminUrl}/service/wsdl/ZimbraAdminService.wsdl`;
    const response = await adminApiManager.page.request.get(wsdlUrl);
    expect(response.status()).toBe(200);
    const text = await response.text();
    expect.soft(text.trim().startsWith('<?xml')).toBeTruthy();
    expect.soft(text).toContain('<wsdl:definitions');
    expect.soft(text).toContain('</wsdl:definitions>');
    expect.soft(text).toContain('CreateAccountRequest');
    expect.soft(text).toContain('ModifyAccountRequest');
  });
});
