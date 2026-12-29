/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations, getExposedNames } from 'admin-ui-test-utils';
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

type InteractiveRowProps = {
  readonly row: ClickableRow;
  readonly selected?: boolean;
  readonly showCheckbox?: boolean;
  readonly onChange?: (id: string) => void;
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

  it('has no axe violations with the row checkbox on', async () => {
    await render(
      <table>
        <tbody>
          <ClickableRowFactory
            index={1}
            row={{ id: 'r1', columns: ['jane@example.com', 'Active'], clickable: true }}
            selected
            selectionMode
            multiSelect
            showCheckbox
            onChange={vi.fn()}
          />
        </tbody>
      </table>,
    );
    await expect.element(page.getByRole('checkbox', { name: 'jane@example.com' })).toBeChecked();

    expect(await getA11yViolations(page.getByRole('table').element())).toEqual([]);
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

    it('falls back to a translated name when the first cell is blank', async () => {
      await renderRow({ id: 'r1', columns: [' ', 'Active'] });

      await expect.poll(() => getExposedNames('checkbox')).toContain('Select row');
    });
  });

  describe('keyboard activation', () => {
    async function renderInteractiveRow({
      row,
      selected = false,
      showCheckbox = false,
      onChange = vi.fn(),
    }: InteractiveRowProps): Promise<void> {
      await render(
        <>
          <button type="button">Before</button>
          <table>
            <tbody>
              <ClickableRowFactory
                index={1}
                row={row}
                selected={selected}
                selectionMode={false}
                multiSelect
                showCheckbox={showCheckbox}
                onChange={onChange}
              />
            </tbody>
          </table>
        </>,
      );
    }

    function trackDefaultPrevented(): { spy: ReturnType<typeof vi.fn>; stop: () => void } {
      const spy = vi.fn();
      const listener = (event: KeyboardEvent): void => spy(event.defaultPrevented);
      globalThis.addEventListener('keydown', listener);
      return { spy, stop: () => globalThis.removeEventListener('keydown', listener) };
    }

    it('clickable rows are in the tab order', async () => {
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: true },
      });

      page.getByRole('button', { name: 'Before' }).element().focus();
      await userEvent.tab();

      await expect.element(page.getByRole('row', { name: /jane@example\.com/ })).toHaveFocus();
    });

    it('Enter activates the focused row', async () => {
      const onChange = vi.fn();
      const onClick = vi.fn();
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: true, onClick },
        onChange,
      });

      page
        .getByRole('row', { name: /jane@example\.com/ })
        .element()
        .focus();
      await userEvent.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledExactlyOnceWith('r1');
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('Space activates the focused row without scrolling the page', async () => {
      const onChange = vi.fn();
      const tracker = trackDefaultPrevented();
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: true },
        onChange,
      });

      page
        .getByRole('row', { name: /jane@example\.com/ })
        .element()
        .focus();
      await userEvent.keyboard(' ');
      tracker.stop();

      expect(onChange).toHaveBeenCalledExactlyOnceWith('r1');
      expect(tracker.spy).toHaveBeenLastCalledWith(true);
    });

    it('Space on the row checkbox toggles only the checkbox', async () => {
      const onChange = vi.fn();
      const onClick = vi.fn();
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: true, onClick },
        showCheckbox: true,
        onChange,
      });

      page.getByRole('checkbox', { name: 'jane@example.com' }).element().focus();
      await userEvent.keyboard(' ');

      expect(onChange).toHaveBeenCalledExactlyOnceWith('r1');
      expect(onClick).not.toHaveBeenCalled();
    });

    it('non-clickable rows are not focusable', async () => {
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: false },
        showCheckbox: true,
      });

      await expect
        .element(page.getByRole('row', { name: /jane@example\.com/ }))
        .not.toHaveAttribute('tabindex');
    });

    it('marks the selected clickable row as current', async () => {
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: true },
        selected: true,
      });

      await expect
        .element(page.getByRole('row', { name: /jane@example\.com/ }))
        .toHaveAttribute('aria-current', 'true');
    });

    it('does not mark an unselected row as current', async () => {
      await renderInteractiveRow({
        row: { id: 'r1', columns: ['jane@example.com'], clickable: true },
      });

      await expect
        .element(page.getByRole('row', { name: /jane@example\.com/ }))
        .not.toHaveAttribute('aria-current');
    });
  });
});
