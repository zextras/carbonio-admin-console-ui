import { BaseTest, test } from '../../BaseTest';
import { expect } from '@playwright/test';
import { runCleanupDomains } from '../../cleanupHelpers';

test.describe('Admin. Mail Transfer Agent Test. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    BaseTest.setAdminSuite.mailTransferAgent();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.MailTransferAgent);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC12-01-31. Advanced. Verify "Advanced" header title should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await expect(adminPageManager.advancedMTA.Elements.Title, '"Advanced" header title should be visible').toBeVisible();
  });

  test('ATC12-01-32. Advanced. Verify Tuning section inputs default values', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advancedMTA.checkDefaultInputValues();
  });

  test('ATC12-01-33. Advanced. Verify "Log level for Amavis" dropdown list should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advancedMTA.Dropdowns.LogLevelAmavis.click();
    await expect(adminPageManager.advancedMTA.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-34. Advanced. Verify "SAS Log level for Amavis" dropdown list should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advancedMTA.Dropdowns.SASLogLevelAmavis.click();
    await expect(adminPageManager.advancedMTA.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-35. Advanced. Verify "SMTP client logging of TLS Activity" dropdown list should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advancedMTA.Dropdowns.SMTPClientLogging.click();
    await expect(adminPageManager.advancedMTA.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-36. Advanced. Verify "LMTP client logging of TLS activity" dropdown list should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advancedMTA.Dropdowns.LMTPClientLogging.click();
    await expect(adminPageManager.advancedMTA.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-37. Advanced. Verify "Mail messages size" radio buttons should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Advanced.click();
    await expect(adminPageManager.advancedMTA.RadioButtons.NoSizeLimit, '"No size limit for mail messages" radio button should be visible').toBeVisible();
    await expect(adminPageManager.advancedMTA.RadioButtons.CustomMaxSize, '"Custom max size mail messages (MB)" radio button should be visible').toBeVisible();
  });

  test('ATC12-01-38. Postscreen Tuning. Header and section titles should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.PostscreenTuning.click();
    await expect(adminPageManager.postscreenTuning.Elements.Title, '"Postscreen Tuning" header title should be visible').toBeVisible();
    await adminPageManager.postscreenTuning.checkSectionTitlesVisibility();
  });

  test('ATC12-01-39. Postscreen Tuning. Info banner and close button should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.PostscreenTuning.click();
    await expect(adminPageManager.postscreenTuning.Elements.GreylistingInfoBanner, 'Greylisting info banner should be visible').toBeVisible();
    await expect(adminPageManager.postscreenTuning.Buttons.CloseInfoBanner, 'Close (X) button should be visible').toBeVisible();
  });

  test('ATC12-01-40. Postscreen Tuning. Verify inputs default state', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.PostscreenTuning.click();
    await adminPageManager.postscreenTuning.checkDefaultInputValues();
  });

  test('ATC12-01-41. Postscreen Tuning. Dropdowns should have default values', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.PostscreenTuning.click();
    await adminPageManager.postscreenTuning.checkDefaultDropdownValues();
  });

  test('ATC12-01-42. Postscreen Tuning. Verify dropdown lists should be visible', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.PostscreenTuning.click();
    await adminPageManager.postscreenTuning.checkDropdownListsOpen();
  });

  test('ATC12-01-43. Postscreen Tuning. Verify toggles default state', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.PostscreenTuning.click();
    await adminPageManager.postscreenTuning.checkDefaultToggleStates();
  });

  test('ATC12-01-44. Outbound Flow. Verify toggles default state', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await adminPageManager.outboundFlow.checkDefaultToggleStates();
  });

  test('ATC12-01-45. Outbound Flow. Verify toggles can be switched on and off', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await adminPageManager.outboundFlow.checkTogglesSwitching();
  });

  test('ATC12-01-46. Outbound Flow. Verify "TLS Security Level" default value and options', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await expect(adminPageManager.outboundFlow.Elements.TLSSecurityLevelValue, '"TLS Security Level" default value should be "May"').toHaveText('May');
    await adminPageManager.outboundFlow.Dropdowns.TLSSecurityLevel.click();
    await expect(adminPageManager.outboundFlow.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
    await expect.soft(adminPageManager.outboundFlow.Elements.DropdownOption('None'), '"None" option should be visible').toBeVisible();
    await expect.soft(adminPageManager.outboundFlow.Elements.DropdownOption('May'), '"May" option should be visible').toBeVisible();
  });

  test('ATC12-01-47. Outbound Flow. Verify Instances table headers', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await expect(adminPageManager.outboundFlow.TableContainer.ColumnHeaders, 'Instances table should have correct headers')
      .toContainText(adminPageManager.outboundFlow.InstancesTableHeaders);
  });

  test('ATC12-01-48. Outbound Flow. Verify "TLS Security Level" value can be changed', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await adminPageManager.outboundFlow.Dropdowns.TLSSecurityLevel.click();
    await adminPageManager.outboundFlow.Elements.DropdownOption('None').click();
    await expect(adminPageManager.outboundFlow.Elements.TLSSecurityLevelValue, '"TLS Security Level" should have "None" value').toHaveText('None');
    await expect.soft(adminPageManager.outboundFlow.Buttons.Save, '"Save" button should be visible').toBeVisible();
    await expect.soft(adminPageManager.outboundFlow.Buttons.Cancel, '"Cancel" button should be visible').toBeVisible();
  });
});