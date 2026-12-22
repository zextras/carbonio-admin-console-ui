import {expect, type Page} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {toggleApi} from '../../ApplicationLogic/Admin/AdminApiLogic/ToggleAPI';
import {privacy} from '../../ApplicationLogic/Admin/AdminUILogic/Components/Privacy';
import {notifications} from '../../ApplicationLogic/Application/appData/appConstants';
import {test as base, type Server} from '../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'privacy');
    await use(adminPage);
  },
});

type PrivacyToggle = {label: string; attribute: string};

const Toggles = {
  sendFullErrorData: {label: 'Send full error data', attribute: 'carbonioSendFullErrorStack'},
  allowDataAnalytics: {label: 'Allow data analytics', attribute: 'carbonioSendAnalytics'},
  allowSurveysForFeedback: {label: 'Allow live survey feedbacks', attribute: 'carbonioAllowFeedback'},
} as const;

// The server config value of a privacy setting in a state: TRUE or FALSE.
function configValue(on: boolean): string {
  return String(on).toUpperCase();
}

// Starts the toggle in the opposite state over SOAP, switches it in the UI and saves, then checks after a
// reload (and in the server config) that the new state was saved. The afterEach restores the original value.
async function switchToggleAndVerifySaved(adminPage: Page, server: Server, toggle: PrivacyToggle, enable: boolean) {
  const screen = privacy(adminPage);
  const config = baseAdminApi(adminPage, server.domain);
  await toggleApi(adminPage, server.domain).setConfigAttribute(toggle.attribute, configValue(!enable));
  // The tab was already open when SOAP changed the setting: reload, then wait for the switch in its new state.
  await adminPage.reload();
  const before = screen.toggleSwitch(toggle.label, !enable);
  await expect(before).toBeVisible();
  await before.click();
  await expect(screen.toggleSwitch(toggle.label, enable)).toBeVisible();
  await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);

  await adminPage.reload();
  await expect(screen.title, 'Privacy tab should be opened').toBeVisible();
  await expect(
    screen.toggleSwitch(toggle.label),
    `"${toggle.label}" should stay checked: ${enable} after a reload`,
  ).toBeChecked({checked: enable});
  expect(await config.getConfigValue(toggle.attribute), `${toggle.attribute} should be saved`).toBe(
    configValue(enable),
  );
}

test.describe('Admin. Privacy Settings. @AdminTests', () => {
  // The tests switch the same three server-wide privacy settings.
  test.describe.configure({mode: 'default', lock: 'privacy-toggles'});

  // The three settings as the test found them. They are restored after every test, in a hook so that a test
  // that fails half-way restores them too; the restore fails loudly if the server refuses it.
  let originals: Array<{attribute: string; value: string}>;

  test.beforeEach(async ({adminPage, server}) => {
    const config = baseAdminApi(adminPage, server.domain);
    originals = [];
    for (const {attribute} of Object.values(Toggles)) {
      originals.push({attribute, value: await config.getConfigValue(attribute)});
    }
  });

  test.afterEach(async ({adminPage, server}) => {
    const api = toggleApi(adminPage, server.domain);
    for (const {attribute, value} of originals) {
      await api.setConfigAttribute(attribute, value);
    }
  });

  test('ATC07-01-01. Check Privacy tab to be opened @AdminTests @shallow', async ({adminPage}) => {
    await expect(privacy(adminPage).title).toBeVisible();
  });

  test('ATC07-01-02. Enable "Send full error data" toggle button and verify it is enabled @AdminTests', async ({adminPage, server}) => {
    await switchToggleAndVerifySaved(adminPage, server, Toggles.sendFullErrorData, true);
  });

  test('ATC07-01-03. Enable "Allow data analytics" toggle button and verify it is enabled @AdminTests', async ({adminPage, server}) => {
    await switchToggleAndVerifySaved(adminPage, server, Toggles.allowDataAnalytics, true);
  });

  test('ATC07-01-04. Enable "Allow surveys for feedback" toggle button and verify it is enabled @AdminTests', async ({adminPage, server}) => {
    await switchToggleAndVerifySaved(adminPage, server, Toggles.allowSurveysForFeedback, true);
  });

  test('ATC07-01-05. Disable "Send full error data" toggle button and verify it is disabled @AdminTests', async ({adminPage, server}) => {
    await switchToggleAndVerifySaved(adminPage, server, Toggles.sendFullErrorData, false);
  });

  test('ATC07-01-06. Disable "Allow data analytics" toggle button and verify it is disabled @AdminTests', async ({adminPage, server}) => {
    await switchToggleAndVerifySaved(adminPage, server, Toggles.allowDataAnalytics, false);
  });

  test('ATC07-01-07. Disable "Allow surveys for feedback" toggle button and verify it is disabled @AdminTests', async ({adminPage, server}) => {
    await switchToggleAndVerifySaved(adminPage, server, Toggles.allowSurveysForFeedback, false);
  });
});
