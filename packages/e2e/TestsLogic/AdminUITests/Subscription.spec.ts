import {test} from '../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../cleanupHelpers';
import {AddonsNotActive, LegacySubscriptionPageRemoved, TrialLicenseRequired, UpdateDataButtonRemoved} from './knownIssues';

test.describe('Admin. Subscription. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Subscription);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

 test('ATC06-01-01. Check Subscription tab is opened in Admin UI', async ({ adminPageManager }) => {
    await expect(adminPageManager.subscription.Elements.Breadcrumbs, 'Subscription path should be visible').toBeVisible();
    await expect(adminPageManager.subscription.Elements.DetailsTitle, 'Subscription details title should be visible').toBeVisible();
  });

  test('ATC06-01-02. Verify Activation section title is visible', async ({ adminPageManager }) => {
    await expect(adminPageManager.subscription.Elements.ActivationTitle, 'Activation section title should be visible').toBeVisible();
  });

  test('ATC06-01-03. Verify Token input is populated with value', async ({ adminPageManager }) => {
    test.fixme(true, LegacySubscriptionPageRemoved);
    await expect(adminPageManager.subscription.Inputs.Token, 'Token input should be visible').toBeVisible();
    await expect(adminPageManager.subscription.Inputs.Token, 'Token input should not be empty').not.toBeEmpty();
  });

  test('ATC06-01-04. Verify Deactivate and Renew buttons are visible', async ({ adminPageManager }) => {
    test.fixme(true, LegacySubscriptionPageRemoved);
    await expect(adminPageManager.subscription.Buttons.Deactivate, 'Deactivate button should be visible').toBeVisible();
    await expect(adminPageManager.subscription.Buttons.Renew, 'Renew button should be visible').toBeVisible();
  });
});

test.describe('Admin. Subscription. New UI (new_subscription_feature_flag). @AdminTests', async () => {
  let AddonNames = {
    activeSync: 'ActiveSync',
    userReplica: 'UserReplica',
  };

  let ActivationMenuItems = {
    renewSubscription: 'Renew subscription',
    changeToken: 'Change token',
    deactivateSubscription: 'Deactivate subscription',
  };

  test.beforeEach(async ({ adminPage, adminPageManager }) => {
    runCleanupDomains();
    await adminPage.evaluate(() => localStorage.setItem('new_subscription_feature_flag', 'true'));
    await adminPage.reload();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Subscription);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.evaluate(() => localStorage.setItem('new_subscription_feature_flag', 'false'));
    await adminPage.close();
  });

  test('ATC06-01-05. Verify PageTitle, ActiveEdition and AddOns titles should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.subscriptionPage.Titles.PageTitle, 'Page title should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Titles.ActiveEdition, 'Active edition title should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Titles.AddOns, 'Add-ons title should be visible').toBeVisible();
  });

  test('ATC06-01-06. Verify banner and badge elements should be visible', async ({adminPageManager}) => {
    test.fixme(true, TrialLicenseRequired);
    await expect(adminPageManager.subscriptionPage.Elements.Banner, 'Banner should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Elements.Badge, 'Badge should be visible').toBeVisible();
  });

  test('ATC06-01-07. Verify Status and Expires cards should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.subscriptionPage.Cards.Status, 'Status card should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Cards.Expires, 'Expires card should be visible').toBeVisible();
  });

  test('ATC06-01-08. Verify ActiveEditionEmail and ActiveEditionWorkspace cards should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.subscriptionPage.Cards.ActiveEditionEmail, 'Active edition Email card should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Cards.ActiveEditionWorkspace, 'Active edition Workspace card should be visible').toBeVisible();
  });

  test('ATC06-01-09. Verify Details and Activation token sections should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.subscriptionPage.Sections.Details, 'Details section should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Sections.ActivationToken, 'Activation token section should be visible').toBeVisible();
  });

  test('ATC06-01-10. Verify ActiveSync and UserReplica add-on rows should be visible', async ({adminPageManager}) => {
    test.fixme(true, AddonsNotActive);
    await expect(adminPageManager.subscriptionPage.Sections.AddonRow(AddonNames.activeSync), 'ActiveSync add-on row should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Sections.AddonRow(AddonNames.userReplica), 'UserReplica add-on row should be visible').toBeVisible();
  });

  test('ATC06-01-11. Verify Update data and Show token buttons should be visible', async ({adminPageManager}) => {
    test.fixme(true, UpdateDataButtonRemoved);
    await expect(adminPageManager.subscriptionPage.Buttons.UpdateData, '"Update data" button should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Buttons.ShowToken, '"SHOW TOKEN" button should be visible').toBeVisible();
  });

  test('ATC06-01-12. Click Details section. Chevron up icon should be visible', async ({adminPageManager}) => {
    await adminPageManager.subscriptionPage.Sections.Details.click();
    await expect(adminPageManager.subscriptionPage.Chevrons.DetailsChevronUp, 'Details chevron up icon should be visible').toBeVisible();
  });

  test('ATC06-01-13. Click Activation token section. Chevron up icon should be visible', async ({adminPageManager}) => {
    await adminPageManager.subscriptionPage.Sections.ActivationToken.click();
    await expect(adminPageManager.subscriptionPage.Chevrons.ActivationTokenChevronUp, 'Activation token chevron up icon should be visible').toBeVisible();
  });

  test('ATC06-01-14. Click Show token button. Hide token button should be visible', async ({adminPageManager}) => {
    await adminPageManager.subscriptionPage.Buttons.ShowToken.click();
    await expect(adminPageManager.subscriptionPage.Buttons.HideToken, '"Hide token" button should be visible').toBeVisible();
  });

  test('ATC06-01-15. Verify More options button should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.subscriptionPage.Buttons.MoreOptions, '"More options" button should be visible').toBeVisible();
  });

  test('ATC06-01-16. Click More options button. Activation menu list should be visible', async ({adminPageManager}) => {
    await adminPageManager.subscriptionPage.Buttons.MoreOptions.click();
    await expect(adminPageManager.subscriptionPage.Menus.ActivationMenuList, 'Activation menu list should be visible').toBeVisible();
  });

  test('ATC06-01-17. Click More options button. Renew subscription, Change token and Deactivate subscription menu items should be visible', async ({adminPageManager}) => {
    await adminPageManager.subscriptionPage.Buttons.MoreOptions.click();
    await expect(adminPageManager.subscriptionPage.Menus.ActivationMenuItem(ActivationMenuItems.renewSubscription), 'Renew subscription menu item should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Menus.ActivationMenuItem(ActivationMenuItems.changeToken), 'Change token menu item should be visible').toBeVisible();
    await expect(adminPageManager.subscriptionPage.Menus.ActivationMenuItem(ActivationMenuItems.deactivateSubscription), 'Deactivate subscription menu item should be visible').toBeVisible();
  });
});
