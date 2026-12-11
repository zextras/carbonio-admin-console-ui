import { BaseTest, test } from '../../BaseTest';
import { expect } from '@playwright/test';
import {MtaMyOriginNotSet} from '../knownIssues';

test.describe('Admin. Mail Transfer Agent Test. @AdminTests', async () => {
  // One test saves the spam subject prefix that another one expects empty.
  test.describe.configure({mode: 'default', lock: 'spam-prefix'});

  test.beforeEach(async ({adminPageManager}) => {
    BaseTest.setAdminSuite.mailTransferAgent();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.MailTransferAgent);
  });

  test.afterEach(async ({adminPage}) => {
    await adminPage.close();
  });

  test('ATC12-01-01. Inbound Flow & Security. Title and important info should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.InboundFlowAndSecurity.click();
    await expect(adminPageManager.inboundFlowAndSecurity.Elements.Title, 'Title should be visible').toBeVisible();
    await expect(adminPageManager.inboundFlowAndSecurity.Elements.ImportantInfo, 'Important info should be visible').toBeVisible();
  });

  test('ATC12-01-02. Inbound Flow & Security. Settings section inputs and buttons should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.InboundFlowAndSecurity.click();
    await expect(adminPageManager.inboundFlowAndSecurity.Input.AddBlockedExtension, 'Add Blocked Extension input should be visible').toBeVisible();
    await expect(adminPageManager.inboundFlowAndSecurity.Buttons.AddCommonlyBlockedExtensions, 'Add Commonly Blocked Extensions button should be enabled').toBeEnabled();
  });

  test('ATC12-01-03. Queue. Title should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Queue.click();
    await expect(adminPageManager.queue.Elements.Title, 'Queue title should be visible').toBeVisible();
  });

  test('ATC12-01-04. Queue. Restart Scan and Flush queues buttons should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Queue.click();
    await expect(adminPageManager.queue.Buttons.RestartScan, 'Restart Scan button should be visible').toBeVisible();
    await expect(adminPageManager.queue.Buttons.FlushQueues, 'Flush Queues button should be visible').toBeVisible();
  });

  test('ATC12-01-05. Queue. Table should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.Queue.click();
    await expect(adminPageManager.queue.TableContainer.Table, 'Queue table should be visible').toBeVisible();
  });

  test('ATC12-01-06. Inbound Flow & Security. Default toggle states should be correct @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.InboundFlowAndSecurity.click();
    await adminPageManager.inboundFlowAndSecurity.checkDefaultToggleStates();
  });

  test('ATC12-01-07. Server Selection. Server list dropdown should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.Textboxes.Input.click();
    await expect(adminPageManager.mailTransferAgentSideMenu.Containers.DropdownContainer, 'Server list dropdown should be visible').toBeVisible();
  });

  test('ATC12-01-08. General. Title and tab should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await expect(adminPageManager.general.Elements.Title, 'General page should be opened').toBeVisible();
    await expect(adminPageManager.mailTransferAgentSideMenu.SideMenu.General, 'General tab should be visible').toBeVisible();
  })

  test('ATC12-01-09. General. Default toggle states should be correct @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await adminPageManager.general.checkDefaultToggleStates();
  })

  test('ATC12-01-10. General. Verify "Log level for Amavis" dropdown list should be visible. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await adminPageManager.general.Dropdowns.LogLevelAmavis.click();
    await expect(adminPageManager.general.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-11. General. Verify "SAS Log level for Amavis" dropdown list should be visible. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await adminPageManager.general.Dropdowns.SASLogLevelAmavis.click();
    await expect(adminPageManager.general.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-12. General. Verify "SMTP client logging" dropdown list should be visible. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await adminPageManager.general.Dropdowns.SMTPClientLogging.click();
    await expect(adminPageManager.general.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-13. General. Verify "LMTP client logging" dropdown list should be visible. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await adminPageManager.general.Dropdowns.LMTPClientLogging.click();
    await expect(adminPageManager.general.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-14. General. Verify "Relay Host" input field should be visible. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await expect(adminPageManager.general.Inputs.RelayHost, '"Relay Host" input field should be visible').toBeVisible();
  });

  test('ATC12-01-15. General. Verify "Fallback Relay Host" input field should be visible. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SelectServer();
    await expect(adminPageManager.general.Inputs.FallbackRelayHost, '"Fallback Relay Host" input field should be visible').toBeVisible();
  });

 test('ATC12-01-16. Outbound Flow. Verify "Outbound Flow" header title should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await expect(adminPageManager.outboundFlow.Elements.Title, '"Outbound Flow" header title should be visible').toBeVisible();
  });

  test('ATC12-01-17. Outbound Flow. Verify empty inputs by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await expect(adminPageManager.outboundFlow.Inputs.MyNetwork, '"My Network" input should be empty').toBeEmpty();
    await expect(adminPageManager.outboundFlow.Inputs.MyHostname, '"My Hostname" input should be empty').toBeEmpty();
    await expect(adminPageManager.outboundFlow.Inputs.FallbackRelayHost, '"Fallback Relay Host" input should be empty').toBeEmpty();
    await expect(adminPageManager.outboundFlow.Inputs.RelayHost, '"Relay Host" input should be empty').toBeEmpty();
  });

  test('ATC12-01-18. Outbound Flow. Verify inputs with default values @AdminTests', async ({adminPageManager}) => {
    test.fixme(true, MtaMyOriginNotSet);
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await expect(adminPageManager.outboundFlow.Inputs.SMTPHeloName, '"SMTP HELO Name" should have value "$myhostname"').toHaveValue('$myhostname');
    await expect(adminPageManager.outboundFlow.Inputs.MyOrigin, '"My Origin" input should have the correct default value').toHaveValue(BaseTest.domain);
  });

  test('ATC12-01-19. Outbound Flow. Verify "TLS Security Level" dropdown list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await adminPageManager.outboundFlow.Dropdowns.TLSSecurityLevel.click();
    await expect(adminPageManager.outboundFlow.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-20. Outbound Flow. Verify Instances table should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.OutboundFlow.click();
    await expect(adminPageManager.outboundFlow.TableContainer.Table, 'Instances table should be visible').toBeVisible();
  });

  test('ATC12-01-21. Antivirus & Antispam. Verify "Antivirus & Antispam" header title should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await expect(adminPageManager.antivirusAntispam.Elements.Title, '"Antivirus & Antispam" header title should be visible').toBeVisible();
  });

  test('ATC12-01-22. Antivirus & Antispam. Verify empty inputs by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await expect(adminPageManager.antivirusAntispam.Inputs.AddPrefixToSpamSubject, '"Add this prefix to the Spam mail subject" input should be empty').toBeEmpty();
    await expect(adminPageManager.antivirusAntispam.Inputs.DefinitionMirrors, '"Definition Mirrors" input should be empty').toBeEmpty();
    await expect(adminPageManager.antivirusAntispam.Inputs.AdditionalVirusDefinition, '"Additional Virus Definition" input should be empty').toBeEmpty();
  });

  test('ATC12-01-23. Antivirus & Antispam. Verify input with default value @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await expect(adminPageManager.antivirusAntispam.Inputs.DefinitionUpdateFrequency, '"Definition Update Frequency" input should contain value "2"').toHaveValue('2');
  });

  test('ATC12-01-24. Antivirus & Antispam. Verify ADD and REMOVE buttons disabled state by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await expect(adminPageManager.antivirusAntispam.Buttons.AddDefinitionMirrors, 'Add Definition Mirrors button should be disabled').toBeDisabled();
    await expect(adminPageManager.antivirusAntispam.Buttons.RemoveDefinitionMirrors, 'Remove Definition Mirrors button should be disabled').toBeDisabled();
    await expect(adminPageManager.antivirusAntispam.Buttons.AddAdditionalVirusDefinition, 'Add Additional Virus Definition button should be disabled').toBeDisabled();
    await expect(adminPageManager.antivirusAntispam.Buttons.RemoveAdditionalVirusDefinition, 'Remove Additional Virus Definition button should be disabled').toBeDisabled();
  });

  test('ATC12-01-25. Antivirus & Antispam. Verify "Tolerance for Spam Delivery" dropdown list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await adminPageManager.antivirusAntispam.Dropdowns.ToleranceForSpamDelivery.click();
    await expect(adminPageManager.antivirusAntispam.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-26. Antivirus & Antispam. Verify "Blocked Spam destiny" dropdown list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await adminPageManager.antivirusAntispam.Dropdowns.BlockedSpamDestiny.click();
    await expect(adminPageManager.antivirusAntispam.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-27. Antivirus & Antispam. Verify "Tolerance for Spam Blocking" dropdown list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await adminPageManager.antivirusAntispam.Dropdowns.ToleranceForSpamBlocking.click();
    await expect(adminPageManager.antivirusAntispam.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-28. Antivirus & Antispam. Verify frequency unit dropdown list should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await adminPageManager.antivirusAntispam.Dropdowns.DefinitionUpdateFrequencyUnit.click();
    await expect(adminPageManager.antivirusAntispam.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-29. Antivirus & Antispam. Verify tables should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
    await expect(adminPageManager.antivirusAntispam.Tables.AntivirusMirrorsTable, 'Antivirus Mirrors table should be visible').toBeVisible();
    await expect(adminPageManager.antivirusAntispam.Tables.AdditionalVirusDefinitionTable, 'Additional Virus Definition table should be visible').toBeVisible();
  });

  test.describe('Antivirus & Antispam. Spam subject prefix', async () => {
    let prefix: string;

    test.beforeEach(async ({adminApiManager}) => {
      prefix = '[qa-prefix]';
      await adminApiManager.resetAPI.ResetSpamSubjectPrefix();
    });

    test.afterEach(async ({adminApiManager}) => {
      await adminApiManager.resetAPI.ResetSpamSubjectPrefix();
    });

    test('ATC12-01-30. Antivirus & Antispam. Verify spam subject prefix can be saved and cleared @AdminTests', async ({adminPageManager, adminPage}) => {
      test.fail(true, 'Cleared spam subject prefix is not sent in ModifyConfigRequest and stays saved on the server');
      await adminPageManager.mailTransferAgentSideMenu.SideMenu.AntivirusAndAntispam.click();
      await adminPageManager.antivirusAntispam.Inputs.AddPrefixToSpamSubject.fill(prefix);
      await adminPageManager.antivirusAntispam.Buttons.Save.click();
      await adminPage.reload();
      await expect(adminPageManager.antivirusAntispam.Inputs.AddPrefixToSpamSubject, 'Spam subject prefix should be saved').toHaveValue(prefix);
      await adminPageManager.antivirusAntispam.Inputs.AddPrefixToSpamSubject.clear();
      await adminPageManager.antivirusAntispam.Buttons.Save.click();
      await adminPage.reload();
      await expect(adminPageManager.antivirusAntispam.Inputs.AddPrefixToSpamSubject, 'Spam subject prefix should be empty').toBeEmpty();
    });
  });
});

