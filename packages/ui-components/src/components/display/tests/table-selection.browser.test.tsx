/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations, getExposedNames } from 'admin-ui-test-utils';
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

  it('has no axe violations with clickable, selected and unselected rows', async () => {
    await renderWithI18n(
      <Table
        rows={rows.map((row) => ({ ...row, clickable: true }))}
        headers={headers}
        selectedRows={['r1']}
        onSelectionChange={vi.fn()}
      />,
    );
    await expect
      .element(page.getByRole('checkbox', { name: 'Select all rows' }))
      .toBePartiallyChecked();

    expect(await getA11yViolations(page.getByRole('table').element())).toEqual([]);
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

    it('falls back to a translated name when the first cell is blank', async () => {
      await renderWithI18n(
        <Table
          rows={[
            {
              id: 'r1',
              columns: [
                <ds-text as="span" key="label">
                  {' '}
                </ds-text>,
                'Enabled',
              ],
            },
          ]}
          onSelectionChange={vi.fn()}
        />,
      );

      await expect.poll(() => getExposedNames('checkbox')).toContain('Select row');
    });
  });

  describe('keyboard activation', () => {
    const clickableRows: Array<TRow> = [
      { id: 'r1', columns: ['jane@example.com'], clickable: true },
    ];

    function trackDefaultPrevented(): { spy: ReturnType<typeof vi.fn>; stop: () => void } {
      const spy = vi.fn();
      const listener = (event: KeyboardEvent): void => spy(event.defaultPrevented);
      globalThis.addEventListener('keydown', listener);
      return { spy, stop: () => globalThis.removeEventListener('keydown', listener) };
    }

    it('clickable rows are in the tab order', async () => {
      await renderWithI18n(
        <>
          <button type="button">Before</button>
          <Table rows={clickableRows} showCheckbox={false} onSelectionChange={vi.fn()} />
        </>,
      );

      page.getByRole('button', { name: 'Before' }).element().focus();
      await userEvent.tab();

      await expect.element(page.getByRole('row', { name: /jane@example\.com/ })).toHaveFocus();
    });

    it('Enter activates the focused row', async () => {
      const onSelectionChange = vi.fn();
      await renderWithI18n(
        <Table rows={clickableRows} showCheckbox={false} onSelectionChange={onSelectionChange} />,
      );

      page
        .getByRole('row', { name: /jane@example\.com/ })
        .element()
        .focus();
      await userEvent.keyboard('{Enter}');

      expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['r1']);
    });

    it('Space activates the focused row without scrolling the page', async () => {
      const onSelectionChange = vi.fn();
      const tracker = trackDefaultPrevented();
      await renderWithI18n(
        <Table rows={clickableRows} showCheckbox={false} onSelectionChange={onSelectionChange} />,
      );

      page
        .getByRole('row', { name: /jane@example\.com/ })
        .element()
        .focus();
      await userEvent.keyboard(' ');
      tracker.stop();

      expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['r1']);
      expect(tracker.spy).toHaveBeenLastCalledWith(true);
    });

    it('Space on the row checkbox toggles only the checkbox', async () => {
      const onSelectionChange = vi.fn();
      const onClick = vi.fn();
      await renderWithI18n(
        <Table
          rows={[{ id: 'r1', columns: ['jane@example.com'], clickable: true, onClick }]}
          onSelectionChange={onSelectionChange}
        />,
      );

      page.getByRole('checkbox', { name: 'jane@example.com' }).element().focus();
      await userEvent.keyboard(' ');

      expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['r1']);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('non-clickable rows are not focusable', async () => {
      await renderWithI18n(
        <Table
          rows={[{ id: 'r1', columns: ['jane@example.com'], clickable: false }]}
          onSelectionChange={vi.fn()}
        />,
      );

      await expect
        .element(page.getByRole('row', { name: /jane@example\.com/ }))
        .not.toHaveAttribute('tabindex');
    });

    it('marks the selected clickable row as current', async () => {
      await renderWithI18n(
        <Table
          rows={clickableRows}
          showCheckbox={false}
          selectedRows={['r1']}
          onSelectionChange={vi.fn()}
        />,
      );

      await expect
        .element(page.getByRole('row', { name: /jane@example\.com/ }))
        .toHaveAttribute('aria-current', 'true');
    });

    it('does not mark an unselected row as current', async () => {
      await renderWithI18n(
        <Table rows={clickableRows} showCheckbox={false} onSelectionChange={vi.fn()} />,
      );

      await expect
        .element(page.getByRole('row', { name: /jane@example\.com/ }))
        .not.toHaveAttribute('aria-current');
    });
  });
});
