import {test} from '../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../cleanupHelpers';
import { notifications } from '../../ApplicationLogic/Application/appData/appConstants';

test.describe('Admin. Privacy Settings. @AdminTests', async () => {
  const ToggleNames = {
    sendFullErrorData: 'Send full error data',
    allowDataAnalytics: 'Allow data analytics',
    allowSurveysForFeedback: 'Allow live survey feedbacks',
  };

  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Privacy);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC07-01-01. Check Privacy tab to be opened @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Privacy);
    await expect(adminPageManager.privacy.Elements.Title).toBeVisible();
  });

  test('ATC07-01-02. Enable "Send full error data" toggle button and verify it is enabled @AdminTests', async ({adminApiManager, adminPageManager, page}) => {
    await adminApiManager.toggleAPI.disableToggle('carbonioSendFullErrorStack');
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.sendFullErrorData));
    await adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.sendFullErrorData).click();
    await expect(adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.sendFullErrorData)).toBeVisible();
    await adminPageManager.privacy.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changeSaved);
  });

  test('ATC07-01-03. Enable "Allow data analytics" toggle button and verify it is enabled @AdminTests', async ({adminApiManager, adminPageManager, page}) => {
    await adminApiManager.toggleAPI.disableToggle('carbonioSendAnalytics');
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.allowDataAnalytics));
    await adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.allowDataAnalytics).click();
    await expect(adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.allowDataAnalytics)).toBeVisible();
    await adminPageManager.privacy.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changeSaved);
  });

  test('ATC07-01-04. Enable "Allow surveys for feedback" toggle button and verify it is enabled @AdminTests', async ({adminApiManager, adminPageManager, page}) => {
    await adminApiManager.toggleAPI.disableToggle('carbonioAllowFeedback');
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.allowSurveysForFeedback));
    await adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.allowSurveysForFeedback).click();
    await expect(adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.allowSurveysForFeedback)).toBeVisible();
    await adminPageManager.privacy.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changeSaved);
  });

  test('ATC07-01-05. Disable "Send full error data" toggle button and verify it is disabled @AdminTests', async ({adminApiManager, adminPageManager, page}) => {
    await adminApiManager.toggleAPI.enableToggle('carbonioSendFullErrorStack');
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.sendFullErrorData));
    await adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.sendFullErrorData).click();
    await expect(adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.sendFullErrorData)).toBeVisible();
    await adminPageManager.privacy.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changeSaved);
  });

  test('ATC07-01-06. Disable "Allow data analytics" toggle button and verify it is disabled @AdminTests', async ({adminApiManager, adminPageManager, page}) => {
    await adminApiManager.toggleAPI.enableToggle('carbonioSendAnalytics');
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.allowDataAnalytics));
    await adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.allowDataAnalytics).click();
    await expect(adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.allowDataAnalytics)).toBeVisible();
    await adminPageManager.privacy.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changeSaved);
  });

  test('ATC07-01-07. Disable "Allow surveys for feedback" toggle button and verify it is disabled @AdminTests', async ({adminApiManager, adminPageManager, page}) => {
    await adminApiManager.toggleAPI.enableToggle('carbonioAllowFeedback');
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.allowSurveysForFeedback));
    await adminPageManager.privacy.ToggleButtons.Enabled(ToggleNames.allowSurveysForFeedback).click();
    await expect(adminPageManager.privacy.ToggleButtons.Disabled(ToggleNames.allowSurveysForFeedback)).toBeVisible();
    await adminPageManager.privacy.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationWithTextHiding(notifications.changeSaved);
  });
});
