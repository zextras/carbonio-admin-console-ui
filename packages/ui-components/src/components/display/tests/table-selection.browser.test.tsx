/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import i18next from 'i18next';
import { type ReactElement } from 'react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { Table, type THeader, type TRow } from '../Table';

const testI18n = i18next.createInstance();
await testI18n.init({
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  resources: { en: { translation: {} } },
});

async function renderWithI18n(ui: ReactElement): Promise<void> {
  await render(<I18nextProvider i18n={testI18n}>{ui}</I18nextProvider>);
}

const rows: Array<TRow> = [
  { id: 'r1', columns: ['Alice'] },
  { id: 'r2', columns: ['Bob'] },
];

const headers: Array<THeader> = [{ id: 'name', label: 'Name' }];

describe('Table selection checkboxes', () => {
  it('should reach the select-all checkbox with Tab before any hover', async () => {
    await renderWithI18n(
      <>
        <button type="button">Before</button>
        <Table rows={rows} headers={headers} onSelectionChange={vi.fn()} />
      </>,
    );

    await page.getByRole('button', { name: 'Before' }).element().focus();
    await userEvent.tab();

    const selectAll = page.getByRole('checkbox', { name: 'Select all rows' });
    await expect.element(selectAll).toHaveFocus();
    await expect.element(selectAll).toBeVisible();
  });

  it('should select a row with Space from the keyboard', async () => {
    const onSelectionChange = vi.fn();
    await renderWithI18n(
      <>
        <button type="button">Before</button>
        <Table rows={rows} onSelectionChange={onSelectionChange} />
      </>,
    );

    await page.getByRole('button', { name: 'Before' }).element().focus();
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(page.getByRole('checkbox', { name: 'Alice' })).toHaveFocus();
    await userEvent.keyboard(' ');

    expect(onSelectionChange).toHaveBeenLastCalledWith(['r1']);
  });

  it('should show select-all as partially checked while only some rows are selected', async () => {
    const threeRows: Array<TRow> = [...rows, { id: 'r3', columns: ['Carol'] }];
    await renderWithI18n(<Table rows={threeRows} headers={headers} onSelectionChange={vi.fn()} />);
    const selectAll = page.getByRole('checkbox', { name: 'Select all rows' });

    // The row checkbox is visually hidden until hover or focus, so it is selected from the keyboard.
    page.getByRole('checkbox', { name: 'Alice' }).element().focus();
    await userEvent.keyboard(' ');
    await expect.element(selectAll).toBePartiallyChecked();
    await expect.element(selectAll).not.toBeChecked();

    await selectAll.click();
    await expect.element(selectAll).toBeChecked();
    await expect.element(selectAll).not.toBePartiallyChecked();

    await selectAll.click();
    await expect.element(selectAll).not.toBeChecked();
    await expect.element(selectAll).not.toBePartiallyChecked();
  });

  describe('row checkbox name', () => {
    it('names the row checkbox after the first cell', async () => {
      await renderWithI18n(
        <Table
          rows={[{ id: 'r1', columns: ['jane@example.com', 'Active'] }]}
          onSelectionChange={vi.fn()}
        />,
      );

      await expect
        .element(page.getByRole('checkbox', { name: 'jane@example.com' }))
        .toBeInTheDocument();
    });

    it('uses the row label when given', async () => {
      await renderWithI18n(
        <Table
          rows={[
            {
              id: 'r1',
              label: 'Jane',
              columns: [<span key="avatar" aria-hidden="true" />, 'Active'],
            },
          ]}
          onSelectionChange={vi.fn()}
        />,
      );

      await expect.element(page.getByRole('checkbox', { name: 'Jane' })).toBeInTheDocument();
    });

    it('falls back to a translated name without columns', async () => {
      await renderWithI18n(
        <Table rows={[{ id: 'r1', columns: [] }]} onSelectionChange={vi.fn()} />,
      );

      await expect.element(page.getByRole('checkbox', { name: 'Select row' })).toBeInTheDocument();
    });
  });
});
