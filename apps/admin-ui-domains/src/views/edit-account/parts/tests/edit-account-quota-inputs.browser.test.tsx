/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { cosQuotaQueryKey } from '@zextras/ui-shared';
import {
  createBrowserAPIInterceptor,
  createBrowserSoapAPIInterceptor,
  getQueryClient,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import type { ComputedLimit, QuotaSource } from '../../../../services/account-quota';
import { useAccountForm } from '../../account-form-context';
import { AccountFormTestProvider } from '../../tests/account-form-test-provider';
import { EditAccountQuotaInputs } from '../edit-account-quota-inputs';

const GB = 1024 ** 3;
const TEN_GB = 10 * GB;

const quotaInput = () => page.getByRole('spinbutton', { name: 'Total quota(GB)' });
const unlimited = () => page.getByRole('switch', { name: 'Unlimited quota' });
const revertButton = () =>
  page.getByRole('button', { name: 'Total quota(GB): Click to revert to the inherited value' });
const formQuota = () => page.getByRole('status', { name: 'Form quota' });

function limited(value: number): ComputedLimit {
  return { type: 'limited', value };
}

const FormQuota = () => {
  const { form } = useAccountForm();
  const limit = useSelector(form.store, (s) => s.values.totalComputedQuotaLimit);
  return <output aria-label="Form quota">{JSON.stringify(limit ?? null)}</output>;
};

type SetupOptions = {
  quota?: ComputedLimit;
  source?: QuotaSource;
  domainQuotaLimit?: number;
  cosId?: string;
  cosQuotas?: Record<string, ComputedLimit>;
};

async function setupQuotaInputs({
  quota,
  source,
  domainQuotaLimit,
  cosId,
  cosQuotas = {},
}: SetupOptions = {}): Promise<void> {
  const queryClient = getQueryClient();
  Object.entries(cosQuotas).forEach(([id, totalComputedLimit]) => {
    queryClient.setQueryData(cosQuotaQueryKey(id), {
      type: 'success',
      totalComputedLimit,
      totalQuotaSource: 'cos',
    });
  });
  await setupBrowserTest(
    <AccountFormTestProvider
      values={{ totalComputedQuotaLimit: quota, totalQuotaSource: source, zimbraCOSId: cosId }}
      contextOverrides={{ domainQuotaLimit }}
    >
      <>
        <EditAccountQuotaInputs />
        <FormQuota />
      </>
    </AccountFormTestProvider>,
    { queryClient },
  );
  await expect.element(quotaInput()).toBeVisible();
}

async function expectFormQuota(limit: ComputedLimit | null): Promise<void> {
  await expect.element(formQuota()).toHaveTextContent(JSON.stringify(limit));
}

describe('EditAccountQuotaInputs', () => {
  describe('value', () => {
    it('shows the stored quota in GB', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await expect.element(quotaInput()).toHaveValue(10);
    });

    it.each([
      ['zero', limited(0)],
      ['not set', undefined],
    ])('is empty when the stored quota is %s', async (_, quota) => {
      await setupQuotaInputs({ quota });

      await expect.element(quotaInput()).toHaveValue(null);
    });

    it('writes the typed quota to the form in bytes', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await userEvent.fill(quotaInput(), '123');

      await expect.element(quotaInput()).toHaveValue(123);
      await expectFormQuota(limited(123 * GB));
    });

    it('unsets the quota when the input is cleared', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await userEvent.clear(quotaInput());

      await expect.element(quotaInput()).toHaveValue(null);
      await expectFormQuota(null);
    });

    it('ignores letters', async () => {
      await setupQuotaInputs();

      await userEvent.type(quotaInput(), 'abc');

      await expect.element(quotaInput()).toHaveValue(null);
      await expectFormQuota(null);
    });

    it.each(['e', '+', '-'])('keeps the quota when %s is typed', async (key) => {
      await setupQuotaInputs({ quota: limited(5 * GB) });

      await userEvent.type(quotaInput(), `{End}${key}`);

      await expect.element(quotaInput()).toHaveValue(5);
      await expectFormQuota(limited(5 * GB));
    });

    it('unsets the quota when zero is typed, and drops the zero when the input is left', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await userEvent.clear(quotaInput());
      await userEvent.type(quotaInput(), '0');
      await expectFormQuota(null);

      await userEvent.tab();
      await expect.element(quotaInput()).toHaveValue(null);
    });
  });

  describe('decimals', () => {
    it('keeps the decimal point of the stored quota when more digits are typed', async () => {
      await setupQuotaInputs({ quota: limited(1.5 * GB) });

      await userEvent.type(quotaInput(), '{End}625');

      await expect.element(quotaInput()).toHaveValue(1.5625);
      await expectFormQuota(limited(1.5625 * GB));
    });

    it('accepts a quota under 1 GB typed digit by digit', async () => {
      await setupQuotaInputs();

      await userEvent.type(quotaInput(), '0.05');

      await expect.element(quotaInput()).toHaveValue(0.05);
      await expectFormQuota(limited(53_687_091));
    });

    it('writes whole bytes and still shows the typed quota after the input is left', async () => {
      await setupQuotaInputs();

      await userEvent.type(quotaInput(), '1.1');
      await expectFormQuota(limited(1_181_116_006));

      await userEvent.tab();
      await expect.element(quotaInput()).toHaveValue(1.1);
    });
  });

  describe('unlimited switch', () => {
    it('is disabled when the domain has a limit', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB), domainQuotaLimit: TEN_GB });

      await expect.element(unlimited()).toBeDisabled();
    });

    it('is enabled when the domain has no limit', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await expect.element(unlimited()).toBeEnabled();
    });

    it('restores the saved quota when switched on and off', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await unlimited().click();
      await expectFormQuota({ type: 'unlimited' });
      await expect.element(quotaInput()).toBeDisabled();

      await unlimited().click();
      await expect.element(quotaInput()).toHaveValue(10);
      await expectFormQuota(limited(TEN_GB));
    });

    it('starts from 1 GB when the saved quota is unlimited and it is switched off', async () => {
      await setupQuotaInputs({ quota: { type: 'unlimited' } });

      await unlimited().click();

      await expect.element(quotaInput()).toHaveValue(1);
      await expectFormQuota(limited(GB));
    });
  });

  describe('domain limit', () => {
    it('shows the maximum allowed value', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB), domainQuotaLimit: TEN_GB });

      await expect
        .element(quotaInput())
        .toHaveAccessibleDescription(
          'The maximum allowed value is 10 GB. Unlimited is not available.',
        );
    });

    it('shows no description when the domain has no limit', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB) });

      await expect.element(quotaInput()).not.toHaveAccessibleDescription();
    });

    it('shows the error only once the quota is edited', async () => {
      await setupQuotaInputs({ quota: limited(2 * TEN_GB), domainQuotaLimit: TEN_GB });
      await expect
        .element(quotaInput())
        .toHaveAccessibleDescription(/The maximum allowed value is 10 GB/);
      await expect.element(quotaInput()).not.toHaveAttribute('aria-invalid');

      await userEvent.fill(quotaInput(), '30');

      await expect
        .element(quotaInput())
        .toHaveAccessibleDescription(
          'This value exceeds the domain limit (10 GB). Please enter a lower value.',
        );
      await expect.element(quotaInput()).toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('revert to the inherited quota', () => {
    it('unsets the quota of the account', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB), source: 'account' });

      await userEvent.click(revertButton());

      await expect.element(quotaInput()).toHaveValue(null);
      await expectFormQuota(null);
    });

    it('is reached and used with the keyboard', async () => {
      await setupQuotaInputs({ quota: limited(TEN_GB), source: 'account' });
      await userEvent.click(quotaInput());

      await userEvent.tab();
      await expect.element(revertButton()).toHaveFocus();
      await userEvent.keyboard('{Enter}');

      await expect.element(quotaInput()).toHaveValue(null);
      await expectFormQuota(null);
    });

    it.each(['global', 'domain', 'cos', undefined] as const)(
      'is not offered when the source is %s',
      async (source) => {
        await setupQuotaInputs({ quota: limited(TEN_GB), source });

        await expect.element(revertButton()).not.toBeInTheDocument();
      },
    );

    it('shows the domain limit as the inherited quota', async () => {
      await setupQuotaInputs({
        quota: limited(TEN_GB),
        source: 'account',
        domainQuotaLimit: TEN_GB,
      });

      await userEvent.hover(revertButton());

      await expect.element(page.getByText(/The inherited value was: 10/)).toBeVisible();
      await expect.element(page.getByText('Click to revert.')).toBeVisible();
    });

    it.each([
      ['the COS quota when the domain has no limit', 5 * GB, undefined],
      ['the COS quota when it is lower than the domain limit', 5 * GB, TEN_GB],
      ['the domain limit when it is lower than the COS quota', TEN_GB, 5 * GB],
    ])('shows %s', async (_, cosQuota, domainQuotaLimit) => {
      await setupQuotaInputs({
        quota: limited(TEN_GB),
        source: 'account',
        domainQuotaLimit,
        cosId: 'cos-1',
        cosQuotas: { 'cos-1': limited(cosQuota) },
      });

      await userEvent.hover(revertButton());

      await expect.element(page.getByText(/The inherited value was: 5/)).toBeVisible();
    });

    it('shows the quota of the default COS when the account has no COS of its own', async () => {
      createBrowserSoapAPIInterceptor('SearchDirectory', {
        cos: [
          { name: 'other', id: 'cos-other' },
          { name: 'default', id: 'cos-default' },
        ],
      });
      await setupQuotaInputs({
        quota: limited(TEN_GB),
        source: 'account',
        cosQuotas: { 'cos-other': limited(3 * GB), 'cos-default': limited(5 * GB) },
      });

      await userEvent.hover(revertButton());

      await expect.element(page.getByText(/The inherited value was: 5/)).toBeVisible();
    });

    it('shows the domain limit when the COS quota cannot be read', async () => {
      createBrowserAPIInterceptor('get', '/services/storages/admin/quota/cos/cos-1', () =>
        HttpResponse.json({}, { status: 500 }),
      );
      await setupQuotaInputs({
        quota: limited(TEN_GB),
        source: 'account',
        domainQuotaLimit: TEN_GB,
        cosId: 'cos-1',
      });
      await expect.element(quotaInput()).toBeEnabled();

      await userEvent.hover(revertButton());

      await expect.element(page.getByText(/The inherited value was: 10/)).toBeVisible();
    });
  });
});
