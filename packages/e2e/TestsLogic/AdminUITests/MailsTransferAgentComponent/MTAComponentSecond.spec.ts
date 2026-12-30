import {expect} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {toggleApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/ToggleAPI';
import {advancedMta} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/AdvancedMTA';
import {mailTransferAgentSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/MailTransferAgentSideMenu';
import {outboundFlow} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/OutboundFlow';
import {postscreenTuning} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/PostscreenTuning';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {test as base} from '../../fixtures';

const MESSAGE_SIZE = 'zimbraMtaMaxMessageSize';
const CLIENT_PORT_LOGGING = 'zimbraMtaSmtpdClientPortLogging';

const test = base.extend<{messageSizeLimit: string}>({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'mailTransferAgent');
    await use(adminPage);
  },
  // The default limit in bytes, with the client port logging off; both settings get their earlier values back.
  messageSizeLimit: async ({adminPage, server}, use) => {
    const limit = '10240000';
    const {getConfigValue} = baseAdminApi(adminPage, server.domain);
    const {setConfigAttribute} = toggleApi(adminPage, server.domain);
    const earlierLimit = await getConfigValue(MESSAGE_SIZE);
    const earlierLogging = await getConfigValue(CLIENT_PORT_LOGGING);
    await setConfigAttribute(MESSAGE_SIZE, limit);
    await setConfigAttribute(CLIENT_PORT_LOGGING, 'no');
    // The open console page keeps the config it loaded before.
    await adminPage.reload();
    await use(limit);
    await setConfigAttribute(MESSAGE_SIZE, earlierLimit);
    await setConfigAttribute(CLIENT_PORT_LOGGING, earlierLogging);
  },
});

test.describe('Admin. Mail Transfer Agent Test. @shallow', () => {
  test('ATC12-01-31. Advanced. Verify "Advanced" header title should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    await expect(advancedMta(adminPage).title, '"Advanced" header title should be visible').toBeVisible();
  });

  test('ATC12-01-32. Advanced. Verify Tuning section inputs default values', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    await advancedMta(adminPage).checkDefaultInputValues();
  });

  test('ATC12-01-33. Advanced. Verify "Log level for Amavis" dropdown list should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    const screen = advancedMta(adminPage);
    await screen.logLevelAmavisDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-34. Advanced. Verify "SAS Log level for Amavis" dropdown list should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    const screen = advancedMta(adminPage);
    await screen.sasLogLevelAmavisDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-35. Advanced. Verify "SMTP client logging of TLS Activity" dropdown list should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    const screen = advancedMta(adminPage);
    await screen.smtpClientLoggingDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-36. Advanced. Verify "LMTP client logging of TLS activity" dropdown list should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    const screen = advancedMta(adminPage);
    await screen.lmtpClientLoggingDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-37. Advanced. Verify "Mail messages size" radio buttons should be visible', {lock: 'mta-message-size'}, async ({adminPage, server}) => {
    // "Custom max size" is selected when zimbraMtaMaxMessageSize is set, "No size limit" otherwise
    // (admin console apps/admin-ui-mta/src/views/mta/mta-advanced/mta-advanced.tsx, hasLimit).
    const hasLimit = (await baseAdminApi(adminPage, server.domain).getConfigValue(MESSAGE_SIZE)) !== '';
    const screen = advancedMta(adminPage);

    await mailTransferAgentSideMenu(adminPage).advanced.click();
    await expect(screen.customMaxSizeRadio, `"Custom max size" should be checked: ${hasLimit}`).toBeChecked({
      checked: hasLimit,
    });
    await expect(screen.noSizeLimitRadio, `"No size limit" should be checked: ${!hasLimit}`).toBeChecked({
      checked: !hasLimit,
    });
  });

  test('ATC12-01-38. Postscreen Tuning. Header and section titles should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).postscreenTuning.click();
    const screen = postscreenTuning(adminPage);
    await expect(screen.title, '"Postscreen Tuning" header title should be visible').toBeVisible();
    await screen.checkSectionTitlesVisibility();
  });

  test('ATC12-01-39. Postscreen Tuning. Info banner and close button should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).postscreenTuning.click();
    const screen = postscreenTuning(adminPage);
    await expect(screen.greylistingInfoBanner, 'Greylisting info banner should be visible').toBeVisible();
    await expect(screen.closeInfoBannerButton, 'Close (X) button should be visible').toBeVisible();
  });

  test('ATC12-01-40. Postscreen Tuning. Verify inputs default state', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).postscreenTuning.click();
    await postscreenTuning(adminPage).checkDefaultInputValues();
  });

  test('ATC12-01-41. Postscreen Tuning. Dropdowns should have default values', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).postscreenTuning.click();
    await postscreenTuning(adminPage).checkDefaultDropdownValues();
  });

  test('ATC12-01-42. Postscreen Tuning. Verify dropdown lists should be visible', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).postscreenTuning.click();
    await postscreenTuning(adminPage).checkDropdownListsOpen();
  });

  test('ATC12-01-43. Postscreen Tuning. Verify toggles default state', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).postscreenTuning.click();
    await postscreenTuning(adminPage).checkDefaultToggleStates();
  });

  test('ATC12-01-44. Outbound Flow. Verify toggles default state', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    await outboundFlow(adminPage).checkDefaultToggleStates();
  });

  test('ATC12-01-45. Outbound Flow. Verify toggles can be switched on and off', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    await outboundFlow(adminPage).checkTogglesSwitching();
  });

  test('ATC12-01-46. Outbound Flow. Verify "TLS Security Level" default value and options', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    const screen = outboundFlow(adminPage);
    await expect(screen.tlsSecurityLevelValue, '"TLS Security Level" default value should be "May"').toHaveText(
      'May',
    );
    await screen.tlsSecurityLevelDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
    await expect.soft(screen.dropdownOption('None'), '"None" option should be visible').toBeVisible();
    await expect.soft(screen.dropdownOption('May'), '"May" option should be visible').toBeVisible();
  });

  test('ATC12-01-47. Outbound Flow. Verify Instances table headers', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    const screen = outboundFlow(adminPage);
    await expect(screen.columnHeaders, 'Instances table should have correct headers').toContainText(
      screen.instancesTableHeaders,
    );
  });

  test('ATC12-01-48. Outbound Flow. Verify "TLS Security Level" value can be changed', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    const screen = outboundFlow(adminPage);
    await screen.tlsSecurityLevelDropdown.click();
    await screen.dropdownOption('None').click();
    await expect(screen.tlsSecurityLevelValue, '"TLS Security Level" should have "None" value').toHaveText('None');
    await expect.soft(screen.saveButton, '"Save" button should be visible').toBeVisible();
    await expect.soft(screen.cancelButton, '"Cancel" button should be visible').toBeVisible();
  });
});

test.describe('Admin. Mail Transfer Agent. Mail message size', {lock: 'mta-message-size'}, () => {
  test('ATC12-01-49. Advanced. Save another setting. The max mail message size should not change', async ({adminPage, server, messageSizeLimit}) => {
    const {getConfigValue} = baseAdminApi(adminPage, server.domain);
    const screen = advancedMta(adminPage);
    await mailTransferAgentSideMenu(adminPage).advanced.click();
    await expect(screen.maxSizeForMailMessagesInput, 'The default limit should be shown in MB').toHaveValue('9.77');

    await screen.clientPortLoggingSwitch.click();
    await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);

    // One request saves the whole form: once the logging is on, the size the server holds is the saved one.
    await expect
      .poll(() => getConfigValue(CLIENT_PORT_LOGGING), 'The client port logging should be saved')
      .toBe('yes');
    expect(await getConfigValue(MESSAGE_SIZE), 'The max message size should not change').toBe(messageSizeLimit);
  });
});
