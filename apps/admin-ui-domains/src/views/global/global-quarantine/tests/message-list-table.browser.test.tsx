/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { resetMockWorker, setupBrowserTest } from 'admin-ui-test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { MessageListTable } from '../message-list-table';
import type { IncompleteMessage } from '../quarantine-types';

const FIRST_PAGE = { pageIndex: 0, pageSize: 10 };

function createMessage(): IncompleteMessage {
  return {
    id: 'msg-1',
    parent: '2',
    conversation: '',
    read: true,
    size: 100,
    hasAttachment: false,
    flagged: false,
    urgent: false,
    isDeleted: false,
    isSentByMe: false,
    isForwarded: false,
    isInvite: false,
    isDraft: false,
    isScheduled: false,
    date: new Date(2025, 5, 15, 14, 30).getTime(),
    subject: 'Spam subject',
    fragment: '',
    tags: [],
    parts: [],
    body: { contentType: 'text/plain', content: '' },
    isComplete: true,
    isReplied: false,
    score: '42',
    reason: 'bad content',
    envelopeFrom: 'spammer@example.com',
    envelopeTo: 'admin@example.com',
  };
}

describe('MessageListTable', () => {
  afterEach(() => {
    resetMockWorker();
  });

  it('renders column headers and one row per message', async () => {
    const onOpenMessage = vi.fn();
    await setupBrowserTest(
      <MessageListTable
        messages={[createMessage()]}
        total={1}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        onOpenMessage={onOpenMessage}
      />,
    );

    await expect.element(page.getByText('Date & Time', { exact: true })).toBeVisible();
    await expect.element(page.getByText('Sender', { exact: true })).toBeVisible();
    await expect.element(page.getByText('Subject', { exact: true })).toBeVisible();
    await expect.element(page.getByText('Score', { exact: true })).toBeVisible();
    await expect.element(page.getByText('Reason', { exact: true })).toBeVisible();

    await expect.element(page.getByText('15/06/25 14:30')).toBeVisible();
    await expect.element(page.getByText('spammer@example.com')).toBeVisible();
    await expect.element(page.getByText('Spam subject')).toBeVisible();
    const score = page.getByText('42', { exact: true });
    await expect.element(score).toBeVisible();
    await expect
      .poll(() => globalThis.getComputedStyle(score.element().closest('td')!).textAlign)
      .toBe('right');
    await expect.element(page.getByText('bad content')).toBeVisible();
  });

  it('names the table after the Messages section', async () => {
    await setupBrowserTest(
      <MessageListTable
        messages={[createMessage()]}
        total={1}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        onOpenMessage={vi.fn()}
      />,
    );

    await expect.element(page.getByRole('table', { name: 'Messages', exact: true })).toBeVisible();
  });

  it('calls onOpenMessage with the message when a row is clicked', async () => {
    const onOpenMessage = vi.fn();
    await setupBrowserTest(
      <MessageListTable
        messages={[createMessage()]}
        total={1}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        onOpenMessage={onOpenMessage}
      />,
    );

    await page.getByText('Spam subject').click();

    expect(onOpenMessage).toHaveBeenCalledTimes(1);
    expect(onOpenMessage).toHaveBeenCalledWith(expect.objectContaining({ id: 'msg-1' }));
  });

  it('calls onOpenMessage from the direct view row action', async () => {
    const onOpenMessage = vi.fn();
    await setupBrowserTest(
      <MessageListTable
        messages={[createMessage()]}
        total={1}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        onOpenMessage={onOpenMessage}
      />,
    );

    await page.getByRole('button', { name: /View message for Spam subject/ }).click();

    expect(onOpenMessage).toHaveBeenCalledTimes(1);
    expect(onOpenMessage).toHaveBeenCalledWith(expect.objectContaining({ id: 'msg-1' }));
  });

  it('shows a loading state while pending', async () => {
    await setupBrowserTest(
      <MessageListTable
        messages={[]}
        total={0}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending
        onOpenMessage={vi.fn()}
      />,
    );

    await expect.element(page.getByRole('table')).toBeVisible();
    await expect.poll(() => page.getByRole('row').elements().length).toBeGreaterThan(1);
  });

  it('shows the page range when there are more than ten messages', async () => {
    await setupBrowserTest(
      <MessageListTable
        messages={[createMessage()]}
        total={11}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        onOpenMessage={vi.fn()}
      />,
    );

		await expect.element(page.getByRole('navigation', { name: 'Table pagination' })).toBeVisible();
		await expect.element(page.getByText('1–10 of 11')).toBeVisible();
		const rowsPerPage = page.getByRole('combobox', { name: 'Rows per page' });
		await expect.element(rowsPerPage).toBeVisible();
		for (const size of ['10', '25', '50', '100']) {
			await expect.element(rowsPerPage.getByRole('option', { name: size })).toBeInTheDocument();
		}
  });

  it('shows the empty state when there are no messages and nothing is pending', async () => {
    await setupBrowserTest(
      <MessageListTable
        messages={[]}
        total={0}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        onOpenMessage={vi.fn()}
      />,
    );

    await expect.element(page.getByText('This list is empty.')).toBeVisible();
  });

  it('shows an error state with retry', async () => {
    const onRetry = vi.fn();
    await setupBrowserTest(
      <MessageListTable
        messages={[]}
        total={0}
        pagination={FIRST_PAGE}
        onPaginationChange={() => {}}
        isPending={false}
        isError
        onRetry={onRetry}
        onOpenMessage={vi.fn()}
      />,
    );

    await expect.element(page.getByText('Something went wrong')).toBeVisible();
    await page.getByRole('button', { name: 'Retry' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  describe('Column interactions', () => {
    it('calls onOpenMessage when clicking the date, sender, score and reason columns', async () => {
      const onOpenMessage = vi.fn();
      await setupBrowserTest(
        <MessageListTable
          messages={[createMessage()]}
          total={1}
          pagination={FIRST_PAGE}
          onPaginationChange={() => {}}
          isPending={false}
          onOpenMessage={onOpenMessage}
        />,
      );

      await page.getByText('15/06/25 14:30').click();
      await page.getByText('spammer@example.com').click();
      await page.getByText('42', { exact: true }).click();
      await page.getByText('bad content').click();

      expect(onOpenMessage).toHaveBeenCalledTimes(4);
      expect(onOpenMessage).toHaveBeenCalledWith(expect.objectContaining({ id: 'msg-1' }));
    });

    it('falls back to an empty sender cell when envelopeFrom is missing', async () => {
      const message = { ...createMessage(), envelopeFrom: undefined };
      const onOpenMessage = vi.fn();
      await setupBrowserTest(
        <MessageListTable
          messages={[message]}
          total={1}
          pagination={FIRST_PAGE}
          onPaginationChange={() => {}}
          isPending={false}
          onOpenMessage={onOpenMessage}
        />,
      );

      await expect.element(page.getByText('Spam subject')).toBeVisible();
    });
  });
});
