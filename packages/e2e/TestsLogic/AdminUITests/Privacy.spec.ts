import {expect} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab, reloadIfHidden} from '../../ApplicationLogic/Admin/adminActions';
import {toggleApi} from '../../ApplicationLogic/Admin/AdminApiLogic/ToggleAPI';
import {privacy} from '../../ApplicationLogic/Admin/AdminUILogic/Components/Privacy';
import {notifications} from '../../ApplicationLogic/Application/appData/appConstants';
import {test as base} from '../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'privacy');
    await use(adminPage);
  },
});

test.describe('Admin. Privacy Settings. @AdminTests', () => {
  // The tests switch the same three server-wide privacy settings.
  test.describe.configure({mode: 'default', lock: 'privacy-toggles'});

  const ToggleNames = {
    sendFullErrorData: 'Send full error data',
    allowDataAnalytics: 'Allow data analytics',
    allowSurveysForFeedback: 'Allow live survey feedbacks',
  };

  test('ATC07-01-01. Check Privacy tab to be opened @AdminTests', async ({adminPage}) => {
    await expect(privacy(adminPage).title).toBeVisible();
  });

  test('ATC07-01-02. Enable "Send full error data" toggle button and verify it is enabled @AdminTests', async ({adminPage, server}) => {
    const screen = privacy(adminPage);
    await toggleApi(adminPage, server.domain).disableToggle('carbonioSendFullErrorStack');
    await reloadIfHidden(adminPage, screen.disabledSwitch(ToggleNames.sendFullErrorData));
    await screen.disabledSwitch(ToggleNames.sendFullErrorData).click();
    await expect(screen.enabledSwitch(ToggleNames.sendFullErrorData)).toBeVisible();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
  });

  test('ATC07-01-03. Enable "Allow data analytics" toggle button and verify it is enabled @AdminTests', async ({adminPage, server}) => {
    const screen = privacy(adminPage);
    await toggleApi(adminPage, server.domain).disableToggle('carbonioSendAnalytics');
    await reloadIfHidden(adminPage, screen.disabledSwitch(ToggleNames.allowDataAnalytics));
    await screen.disabledSwitch(ToggleNames.allowDataAnalytics).click();
    await expect(screen.enabledSwitch(ToggleNames.allowDataAnalytics)).toBeVisible();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
  });

  test('ATC07-01-04. Enable "Allow surveys for feedback" toggle button and verify it is enabled @AdminTests', async ({adminPage, server}) => {
    const screen = privacy(adminPage);
    await toggleApi(adminPage, server.domain).disableToggle('carbonioAllowFeedback');
    await reloadIfHidden(adminPage, screen.disabledSwitch(ToggleNames.allowSurveysForFeedback));
    await screen.disabledSwitch(ToggleNames.allowSurveysForFeedback).click();
    await expect(screen.enabledSwitch(ToggleNames.allowSurveysForFeedback)).toBeVisible();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
  });

  test('ATC07-01-05. Disable "Send full error data" toggle button and verify it is disabled @AdminTests', async ({adminPage, server}) => {
    const screen = privacy(adminPage);
    await toggleApi(adminPage, server.domain).enableToggle('carbonioSendFullErrorStack');
    await reloadIfHidden(adminPage, screen.enabledSwitch(ToggleNames.sendFullErrorData));
    await screen.enabledSwitch(ToggleNames.sendFullErrorData).click();
    await expect(screen.disabledSwitch(ToggleNames.sendFullErrorData)).toBeVisible();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
  });

  test('ATC07-01-06. Disable "Allow data analytics" toggle button and verify it is disabled @AdminTests', async ({adminPage, server}) => {
    const screen = privacy(adminPage);
    await toggleApi(adminPage, server.domain).enableToggle('carbonioSendAnalytics');
    await reloadIfHidden(adminPage, screen.enabledSwitch(ToggleNames.allowDataAnalytics));
    await screen.enabledSwitch(ToggleNames.allowDataAnalytics).click();
    await expect(screen.disabledSwitch(ToggleNames.allowDataAnalytics)).toBeVisible();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
  });

  test('ATC07-01-07. Disable "Allow surveys for feedback" toggle button and verify it is disabled @AdminTests', async ({adminPage, server}) => {
    const screen = privacy(adminPage);
    await toggleApi(adminPage, server.domain).enableToggle('carbonioAllowFeedback');
    await reloadIfHidden(adminPage, screen.enabledSwitch(ToggleNames.allowSurveysForFeedback));
    await screen.enabledSwitch(ToggleNames.allowSurveysForFeedback).click();
    await expect(screen.disabledSwitch(ToggleNames.allowSurveysForFeedback)).toBeVisible();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
  });
});
