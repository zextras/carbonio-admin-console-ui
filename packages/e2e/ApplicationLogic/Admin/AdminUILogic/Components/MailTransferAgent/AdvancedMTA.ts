import {type Page, expect} from '@playwright/test';

export function advancedMta(page: Page) {
  const title = page.getByRole('heading', {name: 'Advanced', exact: true, level: 2});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  const dropdownContainer = page.getByRole('listbox');

  const clientPortLoggingSwitch = page.getByRole('switch', {name: 'Enable logging of the remote SMTP client port', exact: true});

  const logLevelAmavisDropdown = page.getByRole('button', {name: 'Log level for Amavis', exact: true});
  const sasLogLevelAmavisDropdown = page.getByRole('button', {name: 'SAS Log level for Amavis', exact: true});
  const smtpClientLoggingDropdown = page.getByRole('button', {name: 'SMTP client logging of TLS Activity', exact: true});
  const lmtpClientLoggingDropdown = page.getByRole('button', {name: 'LMTP client logging of TLS activity', exact: true});

  const maxAntivirusThreadsInput = page.getByRole('textbox', {name: 'Max antivirus threads (value)', exact: true});
  const lmtpThreadsInput = page.getByRole('textbox', {name: 'LMTP threads (Value)', exact: true});
  const milterThreadsInput = page.getByRole('textbox', {name: 'MILTER threads (value)', exact: true});
  const rejectConcurrentMilterConnectionsInput = page.getByRole('textbox', {name: 'Reject concurrent MILTER connections above (value)', exact: true});
  const smtpdSenderLoginMapsInput = page.getByRole('textbox', {name: 'Smtpd sender login maps', exact: true});
  const maxSizeForMailMessagesInput = page.getByRole('textbox', {name: 'Max size for mail messages (MB)', exact: true});

  const noSizeLimitRadio = page.getByRole('radio', {name: 'No size limit for mail messages', exact: true});
  const customMaxSizeRadio = page.getByRole('radio', {name: 'Custom max size mail messages (MB)', exact: true});

  async function checkDefaultInputValues() {
    await expect(maxAntivirusThreadsInput).not.toBeEmpty();
    await expect(lmtpThreadsInput).not.toBeEmpty();
    await expect(milterThreadsInput).not.toBeEmpty();
    await expect(rejectConcurrentMilterConnectionsInput).not.toBeEmpty();
    await expect(smtpdSenderLoginMapsInput).not.toBeEmpty();
    await expect(maxSizeForMailMessagesInput).not.toBeEmpty();
  }

  return {
    title,
    saveButton,
    dropdownContainer,
    clientPortLoggingSwitch,
    logLevelAmavisDropdown,
    sasLogLevelAmavisDropdown,
    smtpClientLoggingDropdown,
    lmtpClientLoggingDropdown,
    maxSizeForMailMessagesInput,
    noSizeLimitRadio,
    customMaxSizeRadio,
    checkDefaultInputValues,
  };
}
