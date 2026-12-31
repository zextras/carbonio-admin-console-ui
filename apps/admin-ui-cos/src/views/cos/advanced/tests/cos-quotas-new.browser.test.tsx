/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { ComputedLimit } from '@zextras/ui-shared';
import { setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { useCosQuotaState } from '../hooks/use-cos-quota-state';
import { COSQuotasNew } from '../sections/quotas-new';

vi.mock('../../../../services/use-invalidate-cos-quota', () => ({
  useInvalidateCosQuota: () => vi.fn(),
}));
vi.mock('../../../../services/set-cos-quota', () => ({ setCosQuota: vi.fn() }));
vi.mock('../../../../services/unset-cos-quota', () => ({ unsetCosQuota: vi.fn() }));

const limitedQuota: ComputedLimit = { type: 'limited', value: 10737418240 };
const unlimitedQuota: ComputedLimit = { type: 'unlimited' };

const QuotaWrapper = ({
  initialQuota,
  initialSource = 'global',
}: {
  initialQuota: ComputedLimit;
  initialSource?: 'global' | 'cos';
}) => {
  const quotaState = useCosQuotaState({
    cosQuotaData: {
      totalComputedLimit: initialQuota,
      totalQuotaSource: initialSource,
    },
  });

  return (
    <>
      <COSQuotasNew
        totalComputedQuotaLimit={quotaState.totalComputedQuotaLimit}
        totalQuotaSource={quotaState.totalQuotaSource}
        initialTotalComputedQuotaLimit={quotaState.initialTotalComputedQuotaLimit}
        onChange={quotaState.onTotalQuotaChange}
        readonlyCOS={false}
        showRevertButton={quotaState.showQuotaRevertButton}
      />
      <span data-testid="is-dirty">{String(quotaState.isDirty)}</span>
    </>
  );
};

describe('COSQuotasNew (browser)', () => {
  it('should render the unlimited quota switch and total quota input', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    await expect.element(page.getByText('Unlimited quota')).toBeVisible();
    await expect.element(page.getByText('Total quota(GB)')).toBeVisible();
  });

  it('should call onChange with limited value in bytes when input changes', async () => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await userEvent.fill(input, '5');

    expect(onChangeMock).toHaveBeenLastCalledWith({
      type: 'limited',
      value: 5368709120,
    });
  });

  it('should keep input empty and not call onChange when input is cleared', async () => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await userEvent.clear(input);

    await expect.element(input).toHaveValue(null);
    expect(onChangeMock).not.toHaveBeenCalledWith(undefined);
  });

  it('should call onChange with unlimited when switch is toggled on', async () => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    await userEvent.click(page.getByRole('switch', { name: 'Unlimited quota' }));

    expect(onChangeMock).toHaveBeenLastCalledWith({ type: 'unlimited' });
  });

  it('should disable the input when unlimited is active', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={unlimitedQuota}
        initialTotalComputedQuotaLimit={unlimitedQuota}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(input).toBeDisabled();
  });

  it('should restore initial limited value when switch is toggled off', async () => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={unlimitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    await userEvent.click(page.getByRole('switch', { name: 'Unlimited quota' }));

    expect(onChangeMock).toHaveBeenLastCalledWith({
      type: 'limited',
      value: 10737418240,
    });
  });

  it('should strip non-numeric characters from input', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={undefined}
        initialTotalComputedQuotaLimit={undefined}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await userEvent.type(input, 'abc');

    await expect.element(input).toHaveValue(null);
  });

  it.each(['e', '+', '-'])('should keep the quota when %s is typed', async (key) => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await userEvent.type(input, `{End}${key}`);

    await expect.element(input).toHaveValue(10);
    expect(onChangeMock).not.toHaveBeenCalled();
  });

  it.each([
    ['1.5', 1_610_612_736],
    ['1.1', 1_181_116_006],
    ['0.05', 53_687_091],
    ['1.05', 1_127_428_915],
  ])('should call onChange with whole bytes when %s is typed', async (text, value) => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={undefined}
        initialTotalComputedQuotaLimit={undefined}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await userEvent.type(input, text);

    await expect.element(input).toHaveValue(Number(text));
    expect(onChangeMock).toHaveBeenLastCalledWith({ type: 'limited', value });
  });

  it('should drop a typed zero when the input is left', async () => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={undefined}
        initialTotalComputedQuotaLimit={undefined}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await userEvent.type(input, '0');
    await userEvent.tab();

    await expect.element(input).toHaveValue(null);
    expect(onChangeMock).not.toHaveBeenCalled();
  });

  it('should show the stored quota without the rounding to whole bytes', async () => {
    const storedQuota: ComputedLimit = { type: 'limited', value: 1_181_116_006 };
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={storedQuota}
        initialTotalComputedQuotaLimit={storedQuota}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    await expect
      .element(page.getByRole('spinbutton', { name: 'Total quota(GB)' }))
      .toHaveValue(1.1);
  });

  it('should disable input when readonlyCOS is true', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={vi.fn()}
        readonlyCOS={true}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(input).toBeDisabled();
  });

  it('should render revert icon when showRevertButton is true', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        totalQuotaSource={'cos'}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={true}
      />,
    );

    const revertIcon = page.getByRole('img', { name: 'Click to revert to the inherited value' });
    await expect.element(revertIcon).toBeVisible();

    await userEvent.hover(revertIcon);
    await expect.element(page.getByText('Click to revert to the inherited value')).toBeVisible();
  });

  it('should call onChange with undefined when revert icon is clicked', async () => {
    const onChangeMock = vi.fn();
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        totalQuotaSource={'cos'}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={onChangeMock}
        readonlyCOS={false}
        showRevertButton={true}
      />,
    );

    await userEvent.click(page.getByRole('img', { name: 'Click to revert to the inherited value' }));

    expect(onChangeMock).toHaveBeenLastCalledWith(undefined);
  });

  it('should render empty input when quota limit is undefined', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={undefined}
        initialTotalComputedQuotaLimit={undefined}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(input).toHaveValue(null);
  });

  it('should display GB value in input when limited quota has a positive value', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={limitedQuota}
        initialTotalComputedQuotaLimit={limitedQuota}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(input).toHaveValue(10);
  });

  it('should render empty input when limited quota value is 0', async () => {
    await setupBrowserTest(
      <COSQuotasNew
        totalComputedQuotaLimit={{ type: 'limited', value: 0 }}
        initialTotalComputedQuotaLimit={{ type: 'limited', value: 0 }}
        onChange={vi.fn()}
        readonlyCOS={false}
        showRevertButton={false}
      />,
    );

    const input = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(input).toHaveValue(null);
  });

  it('should not stay dirty when unlimited quota is toggled off and back on', async () => {
    await setupBrowserTest(<QuotaWrapper initialQuota={unlimitedQuota} initialSource="global" />);

    await expect.element(page.getByTestId('is-dirty')).toHaveTextContent('false');

    await userEvent.click(page.getByRole('switch', { name: 'Unlimited quota' }));
    await expect.element(page.getByTestId('is-dirty')).toHaveTextContent('true');

    await userEvent.click(page.getByRole('switch', { name: 'Unlimited quota' }));

    await expect.element(page.getByTestId('is-dirty')).toHaveTextContent('false');
  });
});
