import { BaseTest, test } from '../../BaseTest';
import { expect } from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';

test.describe('Admin. Legal Hold tests. @AdminTests', () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.LegalHold);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC13-01-01. Check Legal Hold tab to be opened', async ({adminPageManager}) => {
    await expect(adminPageManager.legalHold.Elements.Title, 'Title Legal Hold should be visible').toBeVisible();
  });

  test('ATC13-01-02. Check that Legal Hold toggle is disabled by default', async ({adminPageManager}) => { 
    await adminPageManager.legalHold.checkDefaultToggleStates();
  });

  test('ATC13-01-03. Verify domain and account search inputs are visible', async ({ adminPageManager }) => {
    await expect(adminPageManager.legalHold.Input.TypeDomainName, "Domain selection input should be visible").toBeVisible();
    await expect(adminPageManager.legalHold.Input.SearchForAnAccount, "Account search input should be visible").toBeVisible();
  });

  test('ATC13-01-04. Verify default domain value in the input field', async ({ adminPageManager }) => {
    await expect(adminPageManager.legalHold.Input.TypeDomainName, "Domain input should contain default domain").toHaveValue(BaseTest.domain);
  });

  test('ATC13-01-05. Verify action buttons are disabled by default', async ({ adminPageManager }) => {
    await expect(adminPageManager.legalHold.Buttons.UnsetLegalHold, "Button 'Set Legal Hold' should be disabled").toBeDisabled();
    await expect(adminPageManager.legalHold.Buttons.Restore, "Button 'Restore' should be disabled").toBeDisabled();
  });
});