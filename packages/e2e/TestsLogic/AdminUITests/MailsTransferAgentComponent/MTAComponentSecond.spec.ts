import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {advancedMta} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/AdvancedMTA';
import {mailTransferAgentSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/MailTransferAgentSideMenu';
import {outboundFlow} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/OutboundFlow';
import {postscreenTuning} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/PostscreenTuning';
import {adminSuite} from '../../allure';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'mailTransferAgent');
    await use(adminPage);
  },
});

test.describe('Admin. Mail Transfer Agent Test. @AdminTests', () => {
  test.beforeEach(() => {
    adminSuite('mailTransferAgent');
  });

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

  test('ATC12-01-37. Advanced. Verify "Mail messages size" radio buttons should be visible', async ({adminPage, server}) => {
    // "Custom max size" is selected when zimbraMtaMaxMessageSize is set, "No size limit" otherwise
    // (admin console apps/admin-ui-mta/src/views/mta/mta-advanced/mta-advanced.tsx, hasLimit).
    const hasLimit = (await baseAdminApi(adminPage, server.domain).getConfigValue('zimbraMtaMaxMessageSize')) !== '';
    const screen = advancedMta(adminPage);
    const [selected, other] = hasLimit
      ? [screen.customMaxSizeRadio, screen.noSizeLimitRadio]
      : [screen.noSizeLimitRadio, screen.customMaxSizeRadio];

    await mailTransferAgentSideMenu(adminPage).advanced.click();
    await expect(selected, 'The radio button matching zimbraMtaMaxMessageSize should be checked').toBeChecked();
    await expect(other, 'The other radio button should not be checked').not.toBeChecked();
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
