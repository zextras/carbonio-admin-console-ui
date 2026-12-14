import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {legalHold} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/LegalHold/LegalHold';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'legalHold');
    await use(adminPage);
  },
});

test.describe('Admin. Legal Hold tests. @AdminTests @shallow', () => {
  test('ATC13-01-01. Check Legal Hold tab to be opened', async ({adminPage}) => {
    await expect(legalHold(adminPage).title, 'Title Legal Hold should be visible').toBeVisible();
  });

  test('ATC13-01-02. Check that Legal Hold toggle is disabled by default', async ({adminPage}) => {
    await legalHold(adminPage).checkDefaultToggleStates();
  });

  test('ATC13-01-03. Verify domain and account search inputs are visible', async ({adminPage}) => {
    const hold = legalHold(adminPage);
    await expect(hold.typeDomainNameInput, 'Domain selection input should be visible').toBeVisible();
    await expect(hold.searchForAnAccountInput, 'Account search input should be visible').toBeVisible();
  });

  test('ATC13-01-04. Verify default domain value in the input field', async ({adminPage, server}) => {
    await expect(legalHold(adminPage).typeDomainNameInput, 'Domain input should contain default domain').toHaveValue(
      server.domain,
    );
  });

  test('ATC13-01-05. Verify action buttons are disabled by default', async ({adminPage}) => {
    const hold = legalHold(adminPage);
    await expect(hold.unsetLegalHoldButton, "Button 'Unset Legal Hold' should be disabled").toBeDisabled();
    await expect(hold.restoreButton, "Button 'Restore' should be disabled").toBeDisabled();
  });
});
