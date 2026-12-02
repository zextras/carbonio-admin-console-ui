/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useQuery } from '@tanstack/react-query';
import { page } from 'vitest/browser';

import { setupBrowserTest } from '../utils';
import { getQueryClient } from '../wrapper';

const SeededValue = () => {
  const { data } = useQuery({
    queryKey: ['seeded-value'],
    queryFn: () => Promise.resolve('fetched'),
  });
  return <span>{data}</span>;
};

function waitForNextTask(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 10);
  });
}

describe('getQueryClient', () => {
  it('keeps data seeded with setQueryData until a component reads it, even if the first render is late', async () => {
    const queryClient = getQueryClient();
    queryClient.setQueryData(['seeded-value'], 'seeded');

    // On a busy machine, timers can run between seeding and the component's first render.
    await waitForNextTask();
    await setupBrowserTest(<SeededValue />, { queryClient });

    await expect.element(page.getByText('seeded')).toBeVisible();
  });
});
