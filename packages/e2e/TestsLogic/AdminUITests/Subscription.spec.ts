import {expect} from '@playwright/test';
import {openAdminTab} from '../../ApplicationLogic/Admin/adminActions';
import {subscription} from '../../ApplicationLogic/Admin/AdminUILogic/Components/Subscription/Subscription';
import {subscriptionPage} from '../../ApplicationLogic/Admin/AdminUILogic/Components/Subscription/SubscriptionPage';
import {test as base} from '../fixtures';
import {AddonsNotActive, LegacySubscriptionPageRemoved, TrialLicenseRequired, UpdateDataButtonRemoved} from './knownIssues';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'subscription');
    await use(adminPage);
  },
});

const newUiTest = base.extend({
  adminPage: async ({adminPage}, use) => {
    await adminPage.evaluate(() => localStorage.setItem('new_subscription_feature_flag', 'true'));
    await adminPage.reload();
    await openAdminTab(adminPage, 'subscription');
    await use(adminPage);
  },
});

test.describe('Admin. Subscription. @AdminTests', () => {
  test('ATC06-01-01. Check Subscription tab is opened in Admin UI', async ({adminPage}) => {
    const screen = subscription(adminPage);
    await expect(screen.breadcrumbs, 'Subscription path should be visible').toBeVisible();
    await expect(screen.detailsTitle, 'Subscription details title should be visible').toBeVisible();
  });

  test('ATC06-01-02. Verify Activation section title is visible', async ({adminPage}) => {
    await expect(subscription(adminPage).activationTitle, 'Activation section title should be visible').toBeVisible();
  });

  test('ATC06-01-03. Verify Token input is populated with value', async ({adminPage}) => {
    test.fixme(true, LegacySubscriptionPageRemoved);
    const screen = subscription(adminPage);
    await expect(screen.tokenInput, 'Token input should be visible').toBeVisible();
    await expect(screen.tokenInput, 'Token input should not be empty').not.toBeEmpty();
  });

  test('ATC06-01-04. Verify Deactivate and Renew buttons are visible', async ({adminPage}) => {
    test.fixme(true, LegacySubscriptionPageRemoved);
    const screen = subscription(adminPage);
    await expect(screen.deactivateButton, 'Deactivate button should be visible').toBeVisible();
    await expect(screen.renewButton, 'Renew button should be visible').toBeVisible();
  });
});

newUiTest.describe('Admin. Subscription. New UI (new_subscription_feature_flag). @AdminTests', () => {
  const AddonNames = {
    activeSync: 'ActiveSync',
    userReplica: 'UserReplica',
  };

  const ActivationMenuItems = {
    renewSubscription: 'Renew subscription',
    changeToken: 'Change token',
    deactivateSubscription: 'Deactivate subscription',
  };

  newUiTest('ATC06-01-05. Verify PageTitle, ActiveEdition and AddOns titles should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await expect(screen.pageTitle, 'Page title should be visible').toBeVisible();
    await expect(screen.activeEdition, 'Active edition title should be visible').toBeVisible();
    await expect(screen.addOns, 'Add-ons title should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-06. Verify banner and badge elements should be visible', async ({adminPage}) => {
    newUiTest.fixme(true, TrialLicenseRequired);
    const screen = subscriptionPage(adminPage);
    await expect(screen.banner, 'Banner should be visible').toBeVisible();
    await expect(screen.badge, 'Badge should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-07. Verify Status and Expires cards should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await expect(screen.statusCard, 'Status card should be visible').toBeVisible();
    await expect(screen.expiresCard, 'Expires card should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-08. Verify ActiveEditionEmail and ActiveEditionWorkspace cards should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await expect(screen.activeEditionEmailCard, 'Active edition Email card should be visible').toBeVisible();
    await expect(screen.activeEditionWorkspaceCard, 'Active edition Workspace card should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-09. Verify Details and Activation token sections should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await expect(screen.detailsSection, 'Details section should be visible').toBeVisible();
    await expect(screen.activationTokenSection, 'Activation token section should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-10. Verify ActiveSync and UserReplica add-on rows should be visible', async ({adminPage}) => {
    newUiTest.fixme(true, AddonsNotActive);
    const screen = subscriptionPage(adminPage);
    await expect(screen.addonRow(AddonNames.activeSync), 'ActiveSync add-on row should be visible').toBeVisible();
    await expect(screen.addonRow(AddonNames.userReplica), 'UserReplica add-on row should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-11. Verify Update data and Show token buttons should be visible', async ({adminPage}) => {
    newUiTest.fixme(true, UpdateDataButtonRemoved);
    const screen = subscriptionPage(adminPage);
    await expect(screen.updateDataButton, '"Update data" button should be visible').toBeVisible();
    await expect(screen.showTokenButton, '"SHOW TOKEN" button should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-12. Click Details section. Chevron up icon should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await screen.detailsSection.click();
    await expect(screen.detailsChevronUp, 'Details chevron up icon should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-13. Click Activation token section. Chevron up icon should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await screen.activationTokenSection.click();
    await expect(screen.activationTokenChevronUp, 'Activation token chevron up icon should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-14. Click Show token button. Hide token button should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await screen.showTokenButton.click();
    await expect(screen.hideTokenButton, '"Hide token" button should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-15. Verify More options button should be visible', async ({adminPage}) => {
    await expect(subscriptionPage(adminPage).moreOptionsButton, '"More options" button should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-16. Click More options button. Activation menu list should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await screen.moreOptionsButton.click();
    await expect(screen.activationMenuList, 'Activation menu list should be visible').toBeVisible();
  });

  newUiTest('ATC06-01-17. Click More options button. Renew subscription, Change token and Deactivate subscription menu items should be visible', async ({adminPage}) => {
    const screen = subscriptionPage(adminPage);
    await screen.moreOptionsButton.click();
    await expect(screen.activationMenuItem(ActivationMenuItems.renewSubscription), 'Renew subscription menu item should be visible').toBeVisible();
    await expect(screen.activationMenuItem(ActivationMenuItems.changeToken), 'Change token menu item should be visible').toBeVisible();
    await expect(screen.activationMenuItem(ActivationMenuItems.deactivateSubscription), 'Deactivate subscription menu item should be visible').toBeVisible();
  });
});
