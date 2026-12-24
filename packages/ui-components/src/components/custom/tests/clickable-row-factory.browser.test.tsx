/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { type ClickableRow, ClickableRowFactory } from '../clickable-row-factory';

type SelectableRowProps = {
  onChange?: (id: string) => void;
};

const SelectableRow = ({ onChange }: SelectableRowProps) => {
  const [selected, setSelected] = useState(false);
  return (
    <>
      <button type="button">Before</button>
      <table>
        <tbody>
          <ClickableRowFactory
            index={1}
            row={{ id: 'volume-1', columns: ['message1', 'Primary'] }}
            selected={selected}
            selectionMode={false}
            multiSelect
            showCheckbox
            onChange={(id) => {
              setSelected((prev) => !prev);
              onChange?.(id);
            }}
          />
        </tbody>
      </table>
    </>
  );
};

async function renderRow(row: ClickableRow): Promise<void> {
  await render(
    <table>
      <tbody>
        <ClickableRowFactory
          index={1}
          row={row}
          selected={false}
          selectionMode={false}
          multiSelect
          showCheckbox
          onChange={vi.fn()}
        />
      </tbody>
    </table>,
  );
}

describe('ClickableRowFactory', () => {
  it('should reach the row checkbox with Tab even before any hover', async () => {
    await render(<SelectableRow />);

    await page.getByRole('button', { name: 'Before' }).element().focus();
    await userEvent.tab();

    const checkbox = page.getByRole('checkbox', { name: 'message1' });
    await expect.element(checkbox).toHaveFocus();
    await expect.element(checkbox).toBeVisible();
  });

  it('should select the row with Space from the keyboard', async () => {
    const onChange = vi.fn();
    await render(<SelectableRow onChange={onChange} />);

    await page.getByRole('button', { name: 'Before' }).element().focus();
    await userEvent.tab();
    await userEvent.keyboard(' ');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('volume-1');
    await expect.element(page.getByRole('checkbox', { name: 'message1' })).toBeChecked();
  });

  it('should show the row index while the checkbox is neither hovered nor focused', async () => {
    await render(<SelectableRow />);

    await expect.element(page.getByText('1', { exact: true })).toBeVisible();
    const checkbox = page.getByRole('checkbox', { name: 'message1' }).element();
    const wrapper = checkbox.closest('td')?.firstElementChild as HTMLElement;
    expect(wrapper.contains(checkbox)).toBe(true);
    expect(wrapper.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  });

  describe('row checkbox name', () => {
    it('names the row checkbox after the first cell', async () => {
      await renderRow({ id: 'r1', columns: ['jane@example.com', 'Active'] });

      await expect
        .element(page.getByRole('checkbox', { name: 'jane@example.com' }))
        .toBeInTheDocument();
    });

    it('uses the row label when given', async () => {
      await renderRow({
        id: 'r1',
        label: 'Jane',
        columns: [<span key="avatar" aria-hidden="true" />, 'Active'],
      });

      await expect.element(page.getByRole('checkbox', { name: 'Jane' })).toBeInTheDocument();
    });

    it('falls back to a translated name without columns', async () => {
      await renderRow({ id: 'r1', columns: [] });

      await expect.element(page.getByRole('checkbox', { name: 'Select row' })).toBeInTheDocument();
    });
  });
});
