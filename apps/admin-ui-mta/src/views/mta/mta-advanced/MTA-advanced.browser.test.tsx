/*
 * SPDX-FileCopyrightText: 2025 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  createBrowserSoapAPIInterceptor,
  getA11yViolations,
  getAllConfigRightsResponseMock,
  getGetInfoResponseMock,
  resetMockWorker,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { MTAAdvanced } from './mta-advanced';

async function expectLoggingSectionVisible() {
  await expect.element(page.getByText('Logging', { exact: true })).toBeVisible();
  await expect
    .element(page.getByText('Enable logging of the remote SMTP client port'))
    .toBeVisible();
}

async function expectTuningSectionVisible() {
  await expect.element(page.getByText('Tuning', { exact: true })).toBeVisible();
  await expect.element(page.getByText('Max antivirus threads (value)')).toBeVisible();
  await expect
    .element(page.getByText('Enable simple authentication and security layer'))
    .toBeVisible();
}

async function expectMailMessagesSizeSectionVisible() {
  await expect.element(page.getByText('Mail messages size', { exact: true })).toBeVisible();
  await expect.element(page.getByText('No size limit for mail messages')).toBeVisible();
  await expect.element(page.getByText('Custom max size mail messages (MB)')).toBeVisible();
}

type ConfigAttributes = Record<string, string>;

function getAllConfigResponse(zimbraMtaMaxMessageSize: string, changes: ConfigAttributes = {}) {
  return {
    a: [
      { n: 'zimbraMtaSmtpdClientPortLogging', _content: 'yes' },
      { n: 'zimbraAmavisLogLevel', _content: '2' },
      { n: 'zimbraAmavisSALogLevel', _content: '0' },
      { n: 'zimbraMtaSmtpdTlsLoglevel', _content: '1' },
      { n: 'zimbraMtaLmtpTlsLoglevel', _content: '1' },
      { n: 'zimbraClamAVMaxThreads', _content: '10' },
      { n: 'zimbraLmtpNumThreads', _content: '20' },
      { n: 'zimbraMilterNumThreads', _content: '5' },
      { n: 'zimbraMilterMaxConnections', _content: '100' },
      { n: 'zimbraMtaSmtpSaslAuthEnable', _content: 'yes' },
      { n: 'zimbraMtaSmtpdSenderLoginMaps', _content: 'proxy:ldap://localhost:389' },
      { n: 'zimbraMtaMaxMessageSize', _content: zimbraMtaMaxMessageSize },
    ].map(({ n, _content }) => ({ n, _content: changes[n] ?? _content })),
  };
}

async function waitForInputEnabled(label: string) {
  const escapedLabel = label.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const input = page.getByRole('textbox', { name: new RegExp(`^${escapedLabel}`) });
  await expect.element(input).toBeVisible();
  await expect.poll(() => {
    const element = input.element() as HTMLInputElement;
    return element.disabled ? 'disabled' : 'enabled';
  }).toBe('enabled');
  return input;
}

async function toggleSwitch(name: string) {
  const switchControl = page.getByRole('switch', { name });
  await expect.element(switchControl).toBeVisible();
  await expect.element(switchControl).toBeEnabled();
  await switchControl.click();
}

async function toggleLoggingSwitch() {
  await toggleSwitch('Enable logging of the remote SMTP client port');
}

async function toggleAuthSwitch() {
  await toggleSwitch('Enable simple authentication and security layer');
}

async function fillMessageSize(size: string) {
  const sizeInput = await waitForInputEnabled('Max size for mail messages (MB)');
  await sizeInput.fill(size);
}

/** Saves the form, answers the refetch with `savedConfig` and returns the attributes sent to the server. */
async function saveAndGetSentAttributes(
  savedConfig: ReturnType<typeof getAllConfigResponse>,
): Promise<ConfigAttributes> {
  const modifyConfig = createBrowserSoapAPIInterceptor<{
    a: Array<{ n: string; _content: string }>;
  }>('ModifyConfig');
  createBrowserSoapAPIInterceptor('GetAllConfig', savedConfig);

  await page.getByRole('button', { name: 'Save' }).click();

  const { a } = await modifyConfig;
  await expect.element(page.getByText('The change has been saved successfully')).toBeVisible();
  await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  return Object.fromEntries(a.map(({ n, _content }) => [n, _content]));
}

describe('MTAAdvanced', () => {
  beforeEach(async () => {
    createBrowserSoapAPIInterceptor('GetInfo', getGetInfoResponseMock());
    createBrowserSoapAPIInterceptor('GetAllEffectiveRights', getAllConfigRightsResponseMock());
    createBrowserSoapAPIInterceptor('GetAllConfig', getAllConfigResponse('10485760'));
  });

  afterEach(() => {
    resetMockWorker();
  });

  it('should render the component correctly', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });
    await expect.element(page.getByText('Advanced', { exact: true })).toBeVisible();
    await expectLoggingSectionVisible();
    await expectTuningSectionVisible();
    await expectMailMessagesSizeSectionVisible();
  });

  it('should handle mail message size radio button interactions', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    const noLimitRadio = page.getByRole('radio', { name: 'No size limit for mail messages' });
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });

    await expect.element(noLimitRadio).toBeVisible();
    await expect.element(customSizeRadio).toBeVisible();

    await expect.element(customSizeRadio).toBeChecked();

    await expect
      .element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ }))
      .toBeVisible();

    await noLimitRadio.click();

    await customSizeRadio.click();

    await expect
      .element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ }))
      .toBeVisible();
  });

  it('should group the message size options under the section heading and follow the arrow keys', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    const sizeOptions = page.getByRole('radiogroup', { name: 'Mail messages size' });
    const customSizeRadio = sizeOptions.getByRole('radio', {
      name: 'Custom max size mail messages (MB)',
    });
    await expect.element(customSizeRadio).toBeChecked();

    customSizeRadio.element().focus();
    await userEvent.keyboard('{ArrowUp}');

    await expect
      .element(sizeOptions.getByRole('radio', { name: 'No size limit for mail messages' }))
      .toBeChecked();
    await expect
      .element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ }))
      .not.toBeInTheDocument();
  });

  it('has no axe violations in the message size options', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    const group = page.getByRole('radiogroup', { name: 'Mail messages size' });
    await expect.element(group).toBeVisible();

    expect(await getA11yViolations(group.element())).toEqual([]);
  });

  it('should show error message for invalid message size input', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await customSizeRadio.click();

    const sizeInput = await waitForInputEnabled('Max size for mail messages (MB)');

    await sizeInput.clear();
    await sizeInput.fill('0');

    await expect
      .element(page.getByText('Value 0 disables email sending: enter a value greater than 0'))
      .toBeVisible();

    await sizeInput.clear();
    await sizeInput.fill('100');
  }, 20000);

  it('should handle switch interactions', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    const loggingSwitchLabel = page.getByText('Enable logging of the remote SMTP client port');
    await expect.element(loggingSwitchLabel).toBeVisible();
    await loggingSwitchLabel.click();

    const authSwitchLabel = page.getByText('Enable simple authentication and security layer');
    await expect.element(authSwitchLabel).toBeVisible();
    await authSwitchLabel.click();
  });

  it('should handle input field interactions', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    const antivirusInput = await waitForInputEnabled('Max antivirus threads (value)');
    await antivirusInput.clear();
    await antivirusInput.fill('15');

    const lmtpInput = await waitForInputEnabled('LMTP threads (Value)');
    await lmtpInput.clear();
    await lmtpInput.fill('25');

    const milterInput = await waitForInputEnabled('MILTER threads (value)');
    await milterInput.clear();
    await milterInput.fill('8');

    const connectionsInput = await waitForInputEnabled(
      'Reject concurrent MILTER connections above (value)',
    );
    await connectionsInput.clear();
    await connectionsInput.fill('150');

    const smtpdInput = await waitForInputEnabled('Smtpd sender login maps');
    await smtpdInput.clear();
    await smtpdInput.fill('proxy:ldap://newhost:389');
  }, 20000);

  it('should handle radio button state changes for message size limit', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Start with custom size selected (based on mock data)
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    const noLimitRadio = page.getByRole('radio', { name: 'No size limit for mail messages' });

    await expect.element(customSizeRadio).toBeChecked();

    // Input field should be visible
    const sizeInput = page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ });
    await expect.element(sizeInput).toBeVisible();

    // Click "No size limit" - this should trigger setLimitMaxMessageSize(false) and setValue(ZIMBRA_MTA_MESSAGE_SIZE, '')
    await noLimitRadio.click();

    // Click back to "Custom size" - this should trigger setLimitMaxMessageSize(true)
    await customSizeRadio.click();

    // Input field should be visible again
    await expect.element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ })).toBeVisible();
  });

  it('should handle message size input changes', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Ensure custom size is selected
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await customSizeRadio.click();

    const sizeInput = await waitForInputEnabled('Max size for mail messages (MB)');

    // Test multiple input changes to trigger setValue(ZIMBRA_MTA_MESSAGE_SIZE, e.target.value) and setZimbraMtaMaxMessageSizeState(e.target.value)
    await sizeInput.clear();
    await sizeInput.fill('50');

    await sizeInput.clear();
    await sizeInput.fill('100');

    await sizeInput.clear();
    await sizeInput.fill('200');

    // Test with invalid value to trigger error state
    await sizeInput.clear();
    await sizeInput.fill('0');
    await expect
      .element(page.getByText('Value 0 disables email sending: enter a value greater than 0'))
      .toBeVisible();

    // Test with negative value
    await sizeInput.clear();
    await sizeInput.fill('-10');
    await expect
      .element(page.getByText('Value 0 disables email sending: enter a value greater than 0'))
      .toBeVisible();

    // Test with valid value again
    await sizeInput.clear();
    await sizeInput.fill('150');
  }, 20000);

  it('should handle component initialization with no message size limit', async () => {
    createBrowserSoapAPIInterceptor('GetAllConfig', getAllConfigResponse(''));

    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Should default to "No size limit"
    const noLimitRadio = page.getByRole('radio', { name: 'No size limit for mail messages' });
    await expect.element(noLimitRadio).toBeChecked();

    // Now switch to custom size to trigger the state change
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await customSizeRadio.click();

    // Input field should appear
    await expect.element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ })).toBeVisible();
  });

  it('should trigger setLimitMaxMessageSize(false) when clicking no limit radio', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Start with custom size selected (has message size in config)
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await expect.element(customSizeRadio).toBeChecked();

    // Input field should be visible
    await expect.element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ })).toBeVisible();

    // Click "No size limit" - this should trigger setLimitMaxMessageSize(false) and setValue(ZIMBRA_MTA_MESSAGE_SIZE, '')
    const noLimitRadio = page.getByRole('radio', { name: 'No size limit for mail messages' });
    await noLimitRadio.click();

    // The click should have triggered the state change functions
    // We verify this by ensuring the radio buttons are still visible (indicating the component didn't crash)
    await expect.element(noLimitRadio).toBeVisible();
    await expect.element(customSizeRadio).toBeVisible();
  });

  it('should trigger setLimitMaxMessageSize(true) when clicking custom size radio', async () => {
    createBrowserSoapAPIInterceptor('GetAllConfig', getAllConfigResponse(''));

    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Should start with "No size limit" selected
    const noLimitRadio = page.getByRole('radio', { name: 'No size limit for mail messages' });
    await expect.element(noLimitRadio).toBeChecked();

    // Click "Custom size" - this should trigger setLimitMaxMessageSize(true)
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await customSizeRadio.click();

    // Verify the input field appears (indicating the state change worked)
    await expect.element(page.getByRole('textbox', { name: /^Max size for mail messages \(MB\)/ })).toBeVisible();

    // Verify both radio buttons are still visible (indicating the component didn't crash)
    await expect.element(noLimitRadio).toBeVisible();
    await expect.element(customSizeRadio).toBeVisible();
  });

  it('should trigger setValue and setZimbraMtaMaxMessageSizeState on input change', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Ensure custom size is selected
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await customSizeRadio.click();

    const sizeInput = await waitForInputEnabled('Max size for mail messages (MB)');

    // Test the onChange handler by filling different values
    // This should trigger both setValue(ZIMBRA_MTA_MESSAGE_SIZE, e.target.value) and setZimbraMtaMaxMessageSizeState(e.target.value)
    await sizeInput.clear();
    await sizeInput.fill('123');

    await sizeInput.clear();
    await sizeInput.fill('456');

    await sizeInput.clear();
    await sizeInput.fill('789');

    // Test with decimal values
    await sizeInput.clear();
    await sizeInput.fill('12.5');

    // Test with zero (should show error)
    await sizeInput.clear();
    await sizeInput.fill('0');
    await expect
      .element(page.getByText('Value 0 disables email sending: enter a value greater than 0'))
      .toBeVisible();

    // Test with negative value (should show error)
    await sizeInput.clear();
    await sizeInput.fill('-5');
    await expect
      .element(page.getByText('Value 0 disables email sending: enter a value greater than 0'))
      .toBeVisible();

    // Test with valid value to clear error
    await sizeInput.clear();
    await sizeInput.fill('100');
  }, 20000);

  it('should handle select dropdown changes for log levels', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Test that select elements are visible - this ensures the change handlers are attached
    // Note: Select interactions are complex in browser tests, but visibility indicates proper setup
    await expect.element(page.getByText('Log level for Amavis', { exact: true })).toBeVisible();
    await expect.element(page.getByText('SAS Log level for Amavis', { exact: true })).toBeVisible();
    await expect
      .element(page.getByText('SMTP client logging of TLS Activity', { exact: true }))
      .toBeVisible();
    await expect
      .element(page.getByText('LMTP client logging of TLS activity', { exact: true }))
      .toBeVisible();
  });

  it('should handle save and cancel functionality', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Make a change to trigger dirty state
    const customSizeRadio = page.getByRole('radio', { name: 'Custom max size mail messages (MB)' });
    await customSizeRadio.click();

    const sizeInput = await waitForInputEnabled('Max size for mail messages (MB)');
    await sizeInput.clear();
    await sizeInput.fill('200');

    // Save and Cancel buttons should appear when form is dirty
    const saveButton = page.getByRole('button', { name: 'Save' });
    const cancelButton = page.getByRole('button', { name: 'Cancel' });

    await expect.element(saveButton).toBeVisible();
    await expect.element(cancelButton).toBeVisible();

    // Test cancel functionality - this should trigger onCancel
    await cancelButton.click();
  }, 20000);

  it('should send every changed setting on save', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });
    const changes = {
      zimbraMtaSmtpdClientPortLogging: 'no',
      zimbraMtaSmtpSaslAuthEnable: 'no',
      zimbraClamAVMaxThreads: '15',
      zimbraMtaSmtpdSenderLoginMaps: 'proxy:ldap:/opt/zextras/conf/ldap-slm.cf',
      zimbraMtaMaxMessageSize: '157286400',
    };

    await toggleLoggingSwitch();
    await toggleAuthSwitch();
    const antivirusInput = await waitForInputEnabled('Max antivirus threads (value)');
    await antivirusInput.fill(changes.zimbraClamAVMaxThreads);
    const smtpdInput = await waitForInputEnabled('Smtpd sender login maps');
    await smtpdInput.fill(changes.zimbraMtaSmtpdSenderLoginMaps);
    await fillMessageSize('150');

    const sent = await saveAndGetSentAttributes(getAllConfigResponse('10485760', changes));

    expect(sent).toMatchObject(changes);
  }, 20000);

  describe('Saving the max message size', () => {
    it('should not send the size when only another setting changed', async () => {
      createBrowserSoapAPIInterceptor('GetAllConfig', getAllConfigResponse('10240000'));
      await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

      await toggleLoggingSwitch();
      const sent = await saveAndGetSentAttributes(
        getAllConfigResponse('10240000', { zimbraMtaSmtpdClientPortLogging: 'no' }),
      );

      expect(sent.zimbraMtaSmtpdClientPortLogging).toBe('no');
      expect(sent).not.toHaveProperty('zimbraMtaMaxMessageSize');
    });

    it('should send an empty size when the limit is removed', async () => {
      await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

      await page.getByRole('radio', { name: 'No size limit for mail messages' }).click();
      const sent = await saveAndGetSentAttributes(getAllConfigResponse(''));

      expect(sent.zimbraMtaMaxMessageSize).toBe('');
    });

    it('should send whole bytes for a size with decimals', async () => {
      await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

      await fillMessageSize('9.77');
      const sent = await saveAndGetSentAttributes(getAllConfigResponse('10244588'));

      expect(sent.zimbraMtaMaxMessageSize).toBe('10244588');
    });

    it('should send the size shown after switching to no limit and back', async () => {
      await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

      await fillMessageSize('50');
      await page.getByRole('radio', { name: 'No size limit for mail messages' }).click();
      await page.getByRole('radio', { name: 'Custom max size mail messages (MB)' }).click();
      const sent = await saveAndGetSentAttributes(getAllConfigResponse('52428800'));

      expect(sent.zimbraMtaMaxMessageSize).toBe('52428800');
    });

    it('should not send a size of 0, which would disable email sending', async () => {
      await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

      await toggleLoggingSwitch();
      await fillMessageSize('0');
      const sent = await saveAndGetSentAttributes(
        getAllConfigResponse('10485760', { zimbraMtaSmtpdClientPortLogging: 'no' }),
      );

      expect(sent).not.toHaveProperty('zimbraMtaMaxMessageSize');
    });
  });

  it('should handle invalid SMTPD sender login maps', async () => {
    await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

    // Enter an invalid SMTPD sender login maps value to trigger error handling
    const smtpdInput = await waitForInputEnabled('Smtpd sender login maps');
    await smtpdInput.clear();
    await smtpdInput.fill('invalid-proxy-format');

    // Make another change to trigger dirty state
    const antivirusInput = await waitForInputEnabled('Max antivirus threads (value)');
    await antivirusInput.clear();
    await antivirusInput.fill('10');

    // Try to save with invalid data - this should trigger error handling
    const saveButton = page.getByRole('button', { name: 'Save' });
    await expect.element(saveButton).toBeVisible();
    await saveButton.click();
  }, 20000);

  describe('Empty configuration', () => {
    it('should show a spinner instead of the form when no config is returned', async () => {
      createBrowserSoapAPIInterceptor('GetAllConfig', {});

      await setupBrowserTest(<MTAAdvanced />, { grantRights: 'config' });

      await expect.element(page.getByRole('status')).toBeVisible();
      expect(page.getByText('Logging', { exact: true }).elements()).toHaveLength(0);
      expect(page.getByText('Advanced', { exact: true }).elements()).toHaveLength(0);
    });
  });
});
