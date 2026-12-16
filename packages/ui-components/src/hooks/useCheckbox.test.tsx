/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useCheckbox, type UseCheckboxArgs } from './useCheckbox';

type HarnessProps = Omit<UseCheckboxArgs, 'ref'>;

const Harness = (props: HarnessProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const checked = useCheckbox({ ref, ...props });
  return (
    <div ref={ref} role="checkbox" aria-checked={checked} tabIndex={0}>
      box
    </div>
  );
};

function getBox(): HTMLElement {
  return screen.getByRole('checkbox');
}

describe('useCheckbox', () => {
  it('toggles and notifies onChange on click when uncontrolled', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    fireEvent.click(getBox());
    expect(getBox().getAttribute('aria-checked')).toBe('true');
    expect(onChange).toHaveBeenLastCalledWith(true);

    fireEvent.click(getBox());
    expect(getBox().getAttribute('aria-checked')).toBe('false');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('starts from defaultChecked when uncontrolled', () => {
    render(<Harness defaultChecked />);
    expect(getBox().getAttribute('aria-checked')).toBe('true');
  });

  it('calls onClick but not onChange and keeps the value when controlled', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(<Harness value={false} onChange={onChange} onClick={onClick} />);

    fireEvent.click(getBox());

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(getBox().getAttribute('aria-checked')).toBe('false');
  });

  it('ignores clicks when disabled', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(<Harness disabled onChange={onChange} onClick={onClick} />);

    fireEvent.click(getBox());

    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(getBox().getAttribute('aria-checked')).toBe('false');
  });

  it('uses the latest handlers after a re-render', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<Harness onChange={first} />);
    rerender(<Harness onChange={second} />);

    fireEvent.click(getBox());

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(true);
  });
});
