/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import React from 'react';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { LabeledValue } from '../labeled-value';

function CustomIcon(): React.JSX.Element {
  return <span>custom icon</span>;
}

async function getFieldWrapper(): Promise<HTMLElement> {
  const value = await page.getByText('42').element();
  return value.parentElement as HTMLElement;
}

describe('LabeledValue', () => {
  it('renders the label and the value', async () => {
    await render(<LabeledValue label="Accounts" value="42" />);

    await expect.element(page.getByText('Accounts')).toBeVisible();
    await expect.element(page.getByText('42')).toBeVisible();
  });

  it('exposes the value as the definition in a group named by the label', async () => {
    await render(<LabeledValue label="Accounts" value="42" />);

    const value = page
      .getByRole('group', { name: 'Accounts', exact: true })
      .getByRole('definition');
    await expect.element(value).toHaveTextContent('42');
    await expect.element(value).not.toHaveTextContent('Accounts');
  });

  it('renders a custom icon when provided', async () => {
    await render(<LabeledValue label="Accounts" value="42" CustomIcon={CustomIcon} />);

    await expect.element(page.getByText('custom icon')).toBeVisible();
  });

  it('renders the label above and outside the field box', async () => {
    await render(<LabeledValue label="Accounts" value="42" />);

    const label = (await page.getByText('Accounts').element()) as HTMLElement;
    const fieldWrapper = await getFieldWrapper();
    expect(fieldWrapper.contains(label)).toBe(false);
    expect(fieldWrapper.previousElementSibling).toBe(label);
  });

  it('aligns the label and the value on the same left edge', async () => {
    await render(<LabeledValue label="Accounts" value="42" />);

    const label = (await page.getByText('Accounts').element()) as HTMLElement;
    const value = (await page.getByText('42').element()) as HTMLElement;
    expect(value.getBoundingClientRect().left).toBeCloseTo(label.getBoundingClientRect().left, 0);
  });
});
