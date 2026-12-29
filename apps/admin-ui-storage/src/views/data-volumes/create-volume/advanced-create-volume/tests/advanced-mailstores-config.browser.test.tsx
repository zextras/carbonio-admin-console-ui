/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useForm } from '@tanstack/react-form';
import { useSelector } from '@tanstack/react-store';
import { getA11yViolations, setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  AMAZON_USERGUIDE_INTELLIGENT_TIERING_LINK,
  AMAZON_USERGUIDE_STORAGE_CLASS_LINK,
  EXTERNAL_TYPE_VALUE,
  INDEX_TYPE_VALUE,
  LOCAL_TYPE_VALUE,
  PRIMARY_TYPE_VALUE,
  S3,
} from '../../../../../constants';
import { volumeCreateSchema } from '../../schema';
import { VolumeContext } from '../../volume-context';
import { AdvancedMailstoresConfig } from '../advanced-mailstores-config';
import { AdvancedVolumeContext } from '../create-advanced-volume-context';
import type { AdvancedVolumeFormValues } from '../types';

type HarnessOptions = {
  initialAdvanced?: Partial<AdvancedVolumeFormValues>;
  onSelection?: (data: Record<string, unknown>, flag: boolean) => void;
  externalData?: string;
};

function Harness({
  initialAdvanced,
  onSelection,
  externalData,
}: HarnessOptions) {
  const volumeForm = useForm({
    defaultValues: {
      id: '',
      volumeName: 'primary-volume',
      volumeMain: 1,
      path: '',
      isCurrent: false,
      isCompression: false,
      compressionThreshold: '',
      volumeAllocation: 0,
    },
    validators: { onChange: volumeCreateSchema },
    onSubmit: async () => {},
  });

  const advancedForm = useForm({
    defaultValues: {
      volumeName: 'volume-a',
      volumeMain: 0,
      isCurrent: false,
      volumeAllocation: EXTERNAL_TYPE_VALUE,
      bucketName: 'bucket-a',
      unusedBucketType: '',
      tieringSupported: false,
      bucketId: 'bucket-1',
      prefix: '',
      centralized: false,
      useInfrequentAccess: false,
      infrequentAccessThreshold: '',
      useIntelligentTiering: false,
      ...initialAdvanced,
    } as AdvancedVolumeFormValues,
    onSubmit: async () => {},
  });

  const advancedValues = useSelector(advancedForm.store, (s) => s.values);

  return (
    <VolumeContext.Provider value={{ form: volumeForm }}>
      <AdvancedVolumeContext.Provider value={{ form: advancedForm }}>
        <AdvancedMailstoresConfig
          externalData={externalData ?? 'server-a'}
          onSelection={onSelection ?? vi.fn()}
        />
        <div data-testid="advanced-state">{JSON.stringify(advancedValues)}</div>
      </AdvancedVolumeContext.Provider>
    </VolumeContext.Provider>
  );
}

function renderHarness(options: HarnessOptions = {}) {
  const onSelection = options.onSelection ?? vi.fn();
  return {
    onSelection,
    render: () =>
      setupBrowserTest(
        <Harness
          initialAdvanced={options.initialAdvanced}
          onSelection={onSelection}
          externalData={options.externalData}
        />,
      ),
  };
}

describe('AdvancedMailstoresConfig (browser)', () => {
  it('should render Server, Storage Type, and Volume Name labeled values', async () => {
    await renderHarness().render();
    await expect.element(page.getByText('Server', { exact: true }).first()).toBeVisible();
    await expect.element(page.getByText('Storage Type', { exact: true }).first()).toBeVisible();
    await expect.element(page.getByText('Volume Name', { exact: true }).first()).toBeVisible();
  });

  it('should render Bucket Name and ID labeled values', async () => {
    await renderHarness().render();
    await expect.element(page.getByText('Bucket Name', { exact: true }).first()).toBeVisible();
    await expect.element(page.getByText('ID', { exact: true }).first()).toBeVisible();
    await expect.element(page.getByText('bucket-a', { exact: true })).toBeVisible();
    await expect.element(page.getByText('bucket-1', { exact: true })).toBeVisible();
  });

  it('should render Primary and Secondary radio buttons', async () => {
    await renderHarness().render();
    await expect.element(page.getByText('Primary Volume', { exact: true })).toBeVisible();
    await expect
      .element(page.getByText('Secondary Volume', { exact: true }))
      .toBeVisible();
  });

  it('should render the Prefix input', async () => {
    await renderHarness().render();
    await expect
      .element(page.getByRole('textbox', { name: 'Prefix - all objects will have this prefix in their name' }))
      .toBeVisible();
  });

  it('should keep Primary selected when clicked twice', async () => {
    const onSelection = vi.fn();
    await renderHarness({ onSelection }).render();

    await page.getByText('Primary Volume', { exact: true }).click();
    await page.getByText('Primary Volume', { exact: true }).click();

    await expect.element(page.getByRole('radio', { name: 'Primary Volume' })).toBeChecked();
    const volumeTypeCalls = onSelection.mock.calls.filter(([data]) => 'volumeMain' in data);
    expect(volumeTypeCalls).toEqual([[{ volumeMain: 1 }, true]]);
  });

  it('should offer the volume types as a radiogroup named by its heading', async () => {
    const onSelection = vi.fn();
    await renderHarness({ onSelection, initialAdvanced: { volumeMain: 1 } }).render();

    const types = page.getByRole('radiogroup', { name: 'Volume Type' });
    const primary = types.getByRole('radio', { name: 'Primary Volume' });
    await expect.element(primary).toBeChecked();
    primary.element().focus();
    await userEvent.keyboard('{ArrowDown}');

    await expect.element(types.getByRole('radio', { name: 'Secondary Volume' })).toBeChecked();
    expect(onSelection).toHaveBeenLastCalledWith({ volumeMain: 2 }, true);
  });

  it('has no axe violations in the volume types', async () => {
    await renderHarness({ initialAdvanced: { volumeMain: 1 } }).render();

    const group = page.getByRole('radiogroup', { name: 'Volume Type' });
    await expect.element(group).toBeVisible();

    expect(await getA11yViolations(group.element())).toEqual([]);
  });

  it('should toggle Secondary radio on and call onSelection with SECONDARY_TYPE_VALUE', async () => {
    const onSelection = vi.fn();
    await renderHarness({ onSelection }).render();
    await page.getByText('Secondary Volume', { exact: true }).click();
    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ volumeMain: 2 }, true);
    });
  });

  it('should hide tiering switches when unusedBucketType is not S3', async () => {
    await renderHarness({
      initialAdvanced: {
        unusedBucketType: 'Ceph',
        tieringSupported: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
      },
    }).render();

    expect(page.getByText('Use infrequent access', { exact: true }).elements()).toHaveLength(0);
    expect(page.getByText('Use intelligent tiering', { exact: true }).elements()).toHaveLength(0);
  });

  it('should hide tiering switches when tieringSupported is false even with S3 storeType', async () => {
    await renderHarness({
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: false,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
      },
    }).render();

    expect(page.getByText('Use infrequent access', { exact: true }).elements()).toHaveLength(0);
    expect(page.getByText('Use intelligent tiering', { exact: true }).elements()).toHaveLength(0);
  });

  it('should hide tiering switches for Local Block Device allocation even when tiering is supported', async () => {
    await renderHarness({
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: true,
        volumeAllocation: LOCAL_TYPE_VALUE,
      },
    }).render();

    expect(page.getByText('Use infrequent access', { exact: true }).elements()).toHaveLength(0);
    expect(page.getByText('Use intelligent tiering', { exact: true }).elements()).toHaveLength(0);
  });

  it('should render tiering switches when S3 + tieringSupported + Object Storage', async () => {
    await renderHarness({
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
      },
    }).render();

    await expect.element(page.getByText('Use infrequent access', { exact: true })).toBeVisible();
    await expect.element(page.getByText('Use intelligent tiering', { exact: true })).toBeVisible();
  });

  it('should open the Amazon documentation links when tiering doc buttons are clicked', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    await renderHarness({
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
      },
    }).render();

    await page
      .getByRole('button', { name: 'Open Amazon Storage Class Documentation' })
      .click();
    await page.getByRole('button', { name: 'Open Amazon Tiering Documentation' }).click();

    expect(openSpy).toHaveBeenCalledTimes(2);
    expect(openSpy).toHaveBeenCalledWith(
      AMAZON_USERGUIDE_STORAGE_CLASS_LINK,
      '_blank',
      'noopener,noreferrer',
    );
    expect(openSpy).toHaveBeenCalledWith(
      AMAZON_USERGUIDE_INTELLIGENT_TIERING_LINK,
      '_blank',
      'noopener,noreferrer',
    );
    openSpy.mockRestore();
  });

  it('should hide Storage centralized switch for Local Block Device allocation', async () => {
    await renderHarness({
      initialAdvanced: { volumeAllocation: LOCAL_TYPE_VALUE },
    }).render();

    expect(
      page.getByText('I want this Storage to be centralized', { exact: true }).elements(),
    ).toHaveLength(0);
  });

  it('should render Storage centralized switch for Object Storage allocation', async () => {
    await renderHarness({
      initialAdvanced: { volumeAllocation: EXTERNAL_TYPE_VALUE },
    }).render();

    await expect
      .element(page.getByText('I want this Storage to be centralized', { exact: true }))
      .toBeVisible();
  });

  it('should always render the Set as Current switch', async () => {
    await renderHarness().render();
    await expect.element(page.getByText('Set as Current', { exact: true })).toBeVisible();
  });

  it('should reset tiering form fields via onSelection when tiering is not supported', async () => {
    const onSelection = vi.fn();
    await renderHarness({
      onSelection,
      initialAdvanced: {
        unusedBucketType: 'Ceph',
        tieringSupported: false,
        useInfrequentAccess: true,
        useIntelligentTiering: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
      },
    }).render();

    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ useInfrequentAccess: false }, true);
      expect(onSelection).toHaveBeenCalledWith({ useIntelligentTiering: false }, true);
    });
  });

  it('should update form prefix when typing in the Prefix input', async () => {
    await renderHarness().render();
    await page
      .getByRole('textbox', { name: 'Prefix - all objects will have this prefix in their name' })
      .fill('myprefix');
    await vi.waitFor(() => {
      const state = document.querySelector('[data-testid="advanced-state"]')?.textContent ?? '';
      expect(state).toContain('"prefix":"myprefix"');
    });
  });

  it('should toggle isCurrent on Set as Current click', async () => {
    const onSelection = vi.fn();
    await renderHarness({ onSelection }).render();
    await page.getByText('Set as Current', { exact: true }).click();
    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ isCurrent: true }, true);
    });
  });

  it('should toggle centralized on Storage centralized click', async () => {
    const onSelection = vi.fn();
    await renderHarness({
      onSelection,
      initialAdvanced: { volumeAllocation: EXTERNAL_TYPE_VALUE },
    }).render();
    await page.getByText('I want this Storage to be centralized', { exact: true }).click();
    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ centralized: true }, true);
    });
  });

  it('should clear infrequentAccessThreshold and disable Intelligent tiering when infrequent access is toggled off', async () => {
    const onSelection = vi.fn();
    await renderHarness({
      onSelection,
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
        useInfrequentAccess: true,
        useIntelligentTiering: false,
        infrequentAccessThreshold: '4096',
      },
    }).render();

    await page.getByRole('switch', { name: 'Use infrequent access' }).click();

    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ useInfrequentAccess: false }, true);
      expect(onSelection).toHaveBeenCalledWith({ infrequentAccessThreshold: '' }, true);
    });
  });

  it('should disable Intelligent tiering when Infrequent access is toggled on', async () => {
    const onSelection = vi.fn();
    await renderHarness({
      onSelection,
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
        useInfrequentAccess: false,
        useIntelligentTiering: false,
      },
    }).render();

    await page.getByRole('switch', { name: 'Use infrequent access' }).click();

    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ useInfrequentAccess: true }, true);
      expect(onSelection).toHaveBeenCalledWith({ useIntelligentTiering: false }, true);
    });
  });

  it('should disable Infrequent access when Intelligent tiering is toggled on', async () => {
    const onSelection = vi.fn();
    await renderHarness({
      onSelection,
      initialAdvanced: {
        unusedBucketType: S3,
        tieringSupported: true,
        volumeAllocation: EXTERNAL_TYPE_VALUE,
        useInfrequentAccess: false,
        useIntelligentTiering: false,
      },
    }).render();

    await page.getByRole('switch', { name: 'Use intelligent tiering' }).click();

    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ useIntelligentTiering: true }, true);
      expect(onSelection).toHaveBeenCalledWith({ useInfrequentAccess: false }, true);
    });
  });

  it('should show Index Volume when allocation is LOCAL_TYPE_VALUE regardless of label locale', async () => {
    await renderHarness({
      initialAdvanced: { volumeAllocation: LOCAL_TYPE_VALUE },
    }).render();

    await expect.element(page.getByText('Index Volume', { exact: true })).toBeVisible();
  });

  it('should hide Index Volume when allocation is EXTERNAL_TYPE_VALUE', async () => {
    await renderHarness({
      initialAdvanced: { volumeAllocation: EXTERNAL_TYPE_VALUE },
    }).render();

    expect(page.getByText('Index Volume', { exact: true }).elements()).toHaveLength(0);
  });

  it('should show index radio and path input for local block device', async () => {
    await renderHarness({
      initialAdvanced: { volumeAllocation: LOCAL_TYPE_VALUE },
    }).render();

    await expect.element(page.getByText('Index Volume', { exact: true })).toBeVisible();
    await expect
      .element(page.getByText('Volume Type', { exact: true }).first())
      .toBeVisible();
    await expect
      .element(page.getByText('Volume Options', { exact: true }).first())
      .toBeVisible();
    await expect.element(page.getByRole('textbox', { name: 'Volume path' })).toBeVisible();
  });

  it('should toggle compression and accept only numeric thresholds for local block device', async () => {
    const onSelection = vi.fn();
    await renderHarness({
      onSelection,
      initialAdvanced: {
        volumeAllocation: LOCAL_TYPE_VALUE,
        volumeMain: PRIMARY_TYPE_VALUE,
      },
    }).render();

    const compressionSwitch = page.getByRole('switch', { name: 'Enable Compression' });
    await expect.element(compressionSwitch).toBeVisible();

    await compressionSwitch.click();
    await vi.waitFor(() => {
      expect(onSelection).toHaveBeenCalledWith({ isCompression: true }, true);
    });

    const thresholdInput = page.getByRole('spinbutton', { name: 'Compression Threshold' });
    await expect.element(thresholdInput).not.toBeDisabled();

    await thresholdInput.fill('4096');
    const thresholdElement = (await thresholdInput.element()) as HTMLInputElement;
    expect(thresholdElement.value).toBe('4096');
  });

  it('should hide compression controls when index volume is selected for local block device', async () => {
    await renderHarness({
      initialAdvanced: {
        volumeAllocation: LOCAL_TYPE_VALUE,
        volumeMain: INDEX_TYPE_VALUE,
      },
    }).render();

    expect(page.getByRole('switch', { name: 'Enable Compression' }).elements()).toHaveLength(0);
  });
});
