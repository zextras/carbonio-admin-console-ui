import {expect} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {resetApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/ResetAPI';
import {antivirusAntispam} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/AntivirusAntispam';
import {general} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/General';
import {inboundFlowAndSecurity} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/InboundFlowAndSecurity';
import {mailTransferAgentSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/MailTransferAgentSideMenu';
import {outboundFlow} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/OutboundFlow';
import {queue} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/MailTransferAgent/Queue';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {test as base} from '../../fixtures';
import {KnownIssueTimeout} from '../knownIssues';

const test = base.extend<{mtaServer: string}>({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'mailTransferAgent');
    await use(adminPage);
  },
  // The server the General tests select in the server list.
  mtaServer: async ({adminPage, server}, use) => {
    await use(await baseAdminApi(adminPage, server.domain).getMtaServerName());
  },
});

test.describe('Admin. Mail Transfer Agent Test. @AdminTests', () => {
  // One test saves the spam subject prefix that another one expects empty.
  test.describe.configure({mode: 'default', lock: 'spam-prefix'});

  test.beforeAll(async ({adminPage, server}) => {
    await resetApi(adminPage, server.domain).resetSpamSubjectPrefix();
  });

  test('ATC12-01-01. Inbound Flow & Security. Title and important info should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).inboundFlowAndSecurity.click();
    const screen = inboundFlowAndSecurity(adminPage);
    await expect(screen.title, 'Title should be visible').toBeVisible();
    await expect(screen.importantInfo, 'Important info should be visible').toBeVisible();
  });

  test('ATC12-01-02. Inbound Flow & Security. Settings section inputs and buttons should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).inboundFlowAndSecurity.click();
    const screen = inboundFlowAndSecurity(adminPage);
    await expect(screen.addBlockedExtensionInput, 'Add Blocked Extension input should be visible').toBeVisible();
    await expect(
      screen.addCommonlyBlockedExtensionsButton,
      'Add Commonly Blocked Extensions button should be enabled',
    ).toBeEnabled();
  });

  test('ATC12-01-03. Queue. Title should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).queue.click();
    await expect(queue(adminPage).title, 'Queue title should be visible').toBeVisible();
  });

  test('ATC12-01-04. Queue. Restart Scan and Flush queues buttons should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).queue.click();
    const screen = queue(adminPage);
    await expect(screen.restartScanButton, 'Restart Scan button should be visible').toBeVisible();
    await expect(screen.flushQueuesButton, 'Flush Queues button should be visible').toBeVisible();
  });

  test('ATC12-01-05. Queue. Table should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).queue.click();
    await expect(queue(adminPage).table, 'Queue table should be visible').toBeVisible();
  });

  test('ATC12-01-06. Inbound Flow & Security. Default toggle states should be correct @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).inboundFlowAndSecurity.click();
    await inboundFlowAndSecurity(adminPage).checkDefaultToggleStates();
  });

  test('ATC12-01-07. Server Selection. Server list dropdown should be visible @AdminTests @shallow', async ({adminPage}) => {
    const menu = mailTransferAgentSideMenu(adminPage);
    await menu.inputInput.click();
    await expect(menu.dropdownContainer, 'Server list dropdown should be visible').toBeVisible();
  });

  test('ATC12-01-08. General. Title and tab should be visible @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    const menu = mailTransferAgentSideMenu(adminPage);
    await menu.selectServer(mtaServer);
    await expect(general(adminPage).title, 'General page should be opened').toBeVisible();
    await expect(menu.general, 'General tab should be visible').toBeVisible();
  });

  test('ATC12-01-09. General. Default toggle states should be correct @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    await general(adminPage).checkDefaultToggleStates();
  });

  test('ATC12-01-10. General. Verify "Log level for Amavis" dropdown list should be visible. @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    const screen = general(adminPage);
    await screen.logLevelAmavisDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-11. General. Verify "SAS Log level for Amavis" dropdown list should be visible. @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    const screen = general(adminPage);
    await screen.sasLogLevelAmavisDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-12. General. Verify "SMTP client logging" dropdown list should be visible. @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    const screen = general(adminPage);
    await screen.smtpClientLoggingDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-13. General. Verify "LMTP client logging" dropdown list should be visible. @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    const screen = general(adminPage);
    await screen.lmtpClientLoggingDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-14. General. Verify "Relay Host" input field should be visible. @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    await expect(general(adminPage).relayHostInput, '"Relay Host" input field should be visible').toBeVisible();
  });

  test('ATC12-01-15. General. Verify "Fallback Relay Host" input field should be visible. @AdminTests @shallow', async ({adminPage, mtaServer}) => {
    await mailTransferAgentSideMenu(adminPage).selectServer(mtaServer);
    await expect(
      general(adminPage).fallbackRelayHostInput,
      '"Fallback Relay Host" input field should be visible',
    ).toBeVisible();
  });

  test('ATC12-01-16. Outbound Flow. Verify "Outbound Flow" header title should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    await expect(outboundFlow(adminPage).title, '"Outbound Flow" header title should be visible').toBeVisible();
  });

  test('ATC12-01-17. Outbound Flow. Verify empty inputs by default @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    const screen = outboundFlow(adminPage);
    await expect(screen.myNetworkInput, '"My Network" input should be empty').toBeEmpty();
    await expect(screen.myHostnameInput, '"My Hostname" input should be empty').toBeEmpty();
    await expect(screen.fallbackRelayHostInput, '"Fallback Relay Host" input should be empty').toBeEmpty();
    await expect(screen.relayHostInput, '"Relay Host" input should be empty').toBeEmpty();
  });

  test('ATC12-01-18. Outbound Flow. Verify inputs with default values @AdminTests @shallow', async ({adminPage, server}) => {
    const expectedMyOrigin = await baseAdminApi(adminPage, server.domain).getConfigValue('zimbraMtaMyOrigin');
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    const screen = outboundFlow(adminPage);
    await expect(screen.smtpHeloNameInput, '"SMTP HELO Name" should have value "$myhostname"').toHaveValue('$myhostname');
    await expect(screen.myOriginInput, '"My Origin" input should match configured zimbraMtaMyOrigin').toHaveValue(
      expectedMyOrigin,
    );
  });

  test('ATC12-01-19. Outbound Flow. Verify "TLS Security Level" dropdown list should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    const screen = outboundFlow(adminPage);
    await screen.tlsSecurityLevelDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-20. Outbound Flow. Verify Instances table should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).outboundFlow.click();
    await expect(outboundFlow(adminPage).table, 'Instances table should be visible').toBeVisible();
  });

  test('ATC12-01-21. Antivirus & Antispam. Verify "Antivirus & Antispam" header title should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    await expect(
      antivirusAntispam(adminPage).title,
      '"Antivirus & Antispam" header title should be visible',
    ).toBeVisible();
  });

  test('ATC12-01-22. Antivirus & Antispam. Verify empty inputs by default @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await expect(
      screen.addPrefixToSpamSubjectInput,
      '"Add this prefix to the Spam mail subject" input should be empty',
    ).toBeEmpty();
    await expect(screen.definitionMirrorsInput, '"Definition Mirrors" input should be empty').toBeEmpty();
    await expect(
      screen.additionalVirusDefinitionInput,
      '"Additional Virus Definition" input should be empty',
    ).toBeEmpty();
  });

  test('ATC12-01-23. Antivirus & Antispam. Verify input with default value @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    await expect(
      antivirusAntispam(adminPage).definitionUpdateFrequencyInput,
      '"Definition Update Frequency" input should contain value "2"',
    ).toHaveValue('2');
  });

  test('ATC12-01-24. Antivirus & Antispam. Verify ADD and REMOVE buttons disabled state by default @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await expect(screen.addDefinitionMirrorsButton, 'Add Definition Mirrors button should be disabled').toBeDisabled();
    await expect(
      screen.removeDefinitionMirrorsButton,
      'Remove Definition Mirrors button should be disabled',
    ).toBeDisabled();
    await expect(
      screen.addAdditionalVirusDefinitionButton,
      'Add Additional Virus Definition button should be disabled',
    ).toBeDisabled();
    await expect(
      screen.removeAdditionalVirusDefinitionButton,
      'Remove Additional Virus Definition button should be disabled',
    ).toBeDisabled();
  });

  test('ATC12-01-25. Antivirus & Antispam. Verify "Tolerance for Spam Delivery" dropdown list should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await screen.toleranceForSpamDeliveryDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-26. Antivirus & Antispam. Verify "Blocked Spam destiny" dropdown list should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await screen.blockedSpamDestinyDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-27. Antivirus & Antispam. Verify "Tolerance for Spam Blocking" dropdown list should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await screen.toleranceForSpamBlockingDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-28. Antivirus & Antispam. Verify frequency unit dropdown list should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await screen.definitionUpdateFrequencyUnitDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC12-01-29. Antivirus & Antispam. Verify tables should be visible @AdminTests @shallow', async ({adminPage}) => {
    await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
    const screen = antivirusAntispam(adminPage);
    await expect(screen.antivirusMirrorsTable, 'Antivirus Mirrors table should be visible').toBeVisible();
    await expect(
      screen.additionalVirusDefinitionTable,
      'Additional Virus Definition table should be visible',
    ).toBeVisible();
  });

  test.describe('Antivirus & Antispam. Spam subject prefix', () => {
    let prefix: string;

    test.beforeEach(async ({adminPage, server}) => {
      prefix = '[qa-prefix]';
      await resetApi(adminPage, server.domain).resetSpamSubjectPrefix();
    });

    test.afterEach(async ({adminPage, server}) => {
      await resetApi(adminPage, server.domain).resetSpamSubjectPrefix();
    });

    test('ATC12-01-30. Antivirus & Antispam. Verify spam subject prefix can be saved and cleared @AdminTests', async ({adminPage}) => {
      test.fail(true, 'Cleared spam subject prefix is not sent in ModifyConfigRequest and stays saved on the server');
      await mailTransferAgentSideMenu(adminPage).antivirusAndAntispam.click();
      const screen = antivirusAntispam(adminPage);
      await screen.addPrefixToSpamSubjectInput.fill(prefix);
      // Each save is awaited before the reload: a reload during the save would abort it, and the known
      // failure would then pass for the wrong reason.
      await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
      await adminPage.reload();
      await expect(screen.addPrefixToSpamSubjectInput, 'Spam subject prefix should be saved').toHaveValue(prefix);
      await screen.addPrefixToSpamSubjectInput.clear();
      await clickAndAwaitNotification(adminPage, screen.saveButton, notifications.changeSaved);
      await adminPage.reload();
      // The form fills all its fields from the one config load: once the update frequency shows, the prefix
      // field shows its saved value too. Known failure: the cleared prefix stays, so fail at once.
      await expect(screen.definitionUpdateFrequencyInput, 'The saved configuration should be loaded').toHaveValue(/\d/);
      await expect(screen.addPrefixToSpamSubjectInput, 'Spam subject prefix should be empty').toBeEmpty({
        timeout: KnownIssueTimeout,
      });
    });
  });
});
