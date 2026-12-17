/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { DefaultTabBarItem, type DefaultTabBarItemProps, TabBar } from '../TabBar';

function CustomTab({ item, selected, onClick }: DefaultTabBarItemProps) {
  return (
    <DefaultTabBarItem
      item={item}
      selected={selected}
      onClick={onClick}
      underlineColor="primary"
      forceWidthEquallyDistributed={false}
    >
      <span>{item.label}</span>
    </DefaultTabBarItem>
  );
}

describe('TabBar', () => {
  it('renders a tab list with the selected tab marked', async () => {
    await setupBrowserTest(
      <TabBar
        items={[
          { id: 'admin', label: 'ADMIN' },
          { id: 'user', label: 'END USER' },
        ]}
        selected="user"
        onChange={vi.fn()}
      />,
    );

    await expect.element(page.getByRole('tablist')).toBeVisible();
    await expect.element(page.getByRole('tab', { name: 'END USER', selected: true })).toBeVisible();
    await expect.element(page.getByRole('tab', { name: 'ADMIN', selected: false })).toBeVisible();
  });

  it('marks custom tab components built on DefaultTabBarItem as tabs', async () => {
    await setupBrowserTest(
      <TabBar
        items={[
          { id: 'general', label: 'General', CustomComponent: CustomTab },
          { id: 'members', label: 'Members', CustomComponent: CustomTab },
        ]}
        selected="general"
        onChange={vi.fn()}
      />,
    );

    await expect.element(page.getByRole('tab', { name: 'General', selected: true })).toBeVisible();
    await expect.element(page.getByRole('tab', { name: 'Members', selected: false })).toBeVisible();
  });
});
