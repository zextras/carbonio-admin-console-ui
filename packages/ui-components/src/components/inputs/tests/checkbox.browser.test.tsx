/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations } from 'admin-ui-test-utils';
import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { Checkbox } from '../Checkbox';

function resolveColorToken(token: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}

function getIcon(name: string): SVGSVGElement {
  const input = page.getByRole('checkbox', { name }).element();
  return input.nextElementSibling as SVGSVGElement;
}

const ControlledCheckbox = () => {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      label="Keep a copy"
      checked={checked}
      onChange={(e) => setChecked(e.target.checked)}
    />
  );
};

describe('Checkbox', () => {
  describe('semantics', () => {
    it('should expose a native checkbox whose accessible name is the label', async () => {
      await render(<Checkbox label="Keep a copy" />);

      await expect.element(page.getByRole('checkbox', { name: 'Keep a copy' })).not.toBeChecked();
    });

    it('should keep the description out of the accessible name and link it via aria-describedby', async () => {
      await render(<Checkbox label="Keep a copy" description="Stored in the sent folder" />);

      await expect
        .element(page.getByRole('checkbox', { name: 'Keep a copy' }))
        .toHaveAccessibleDescription('Stored in the sent folder');
    });

    it('should merge a caller-provided aria-describedby with the description id', async () => {
      await render(
        <>
          <span id="extra">Extra hint</span>
          <Checkbox label="Keep a copy" description="Main hint" aria-describedby="extra" />
        </>,
      );

      await expect
        .element(page.getByRole('checkbox', { name: 'Keep a copy' }))
        .toHaveAccessibleDescription('Extra hint Main hint');
    });

    it('should not set aria-describedby without a description', async () => {
      await render(<Checkbox label="Keep a copy" description={null} />);

      await expect
        .element(page.getByRole('checkbox', { name: 'Keep a copy' }))
        .not.toHaveAttribute('aria-describedby');
    });

    it('should be named by aria-label when rendered without a visible label', async () => {
      await render(<Checkbox aria-label="Select row" />);

      await expect.element(page.getByRole('checkbox', { name: 'Select row' })).toBeInTheDocument();
    });
  });

  describe('interaction', () => {
    it('should toggle when the label is clicked', async () => {
      await render(<ControlledCheckbox />);

      await page.getByText('Keep a copy').click();
      await expect.element(page.getByRole('checkbox', { name: 'Keep a copy' })).toBeChecked();
    });

    it('should not toggle when the description is clicked', async () => {
      await render(<Checkbox label="Keep a copy" description="Stored in the sent folder" />);

      await page.getByText('Stored in the sent folder').click();
      await expect.element(page.getByRole('checkbox', { name: 'Keep a copy' })).not.toBeChecked();
    });

    it('should toggle with Space when focused', async () => {
      await render(<ControlledCheckbox />);

      await userEvent.tab();
      const input = page.getByRole('checkbox', { name: 'Keep a copy' });
      await expect.element(input).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect.element(input).toBeChecked();
    });

    it('should not toggle with Enter, as a native checkbox', async () => {
      await render(<ControlledCheckbox />);

      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
      await expect.element(page.getByRole('checkbox', { name: 'Keep a copy' })).not.toBeChecked();
    });

    it('should toggle uncontrolled from defaultChecked when the label is clicked', async () => {
      await render(<Checkbox label="Keep a copy" defaultChecked />);

      await page.getByText('Keep a copy').click();
      await expect.element(page.getByRole('checkbox', { name: 'Keep a copy' })).not.toBeChecked();
    });

    it('should stay unchecked when controlled and the parent ignores onChange', async () => {
      const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.checked);
      await render(<Checkbox label="Keep a copy" checked={false} onChange={onChange} />);

      await page.getByText('Keep a copy').click();
      expect(onChange).toHaveBeenCalledOnce();
      expect(onChange.mock.results[0]?.value).toBe(true);
      await expect.element(page.getByRole('checkbox', { name: 'Keep a copy' })).not.toBeChecked();
    });

    it('should not toggle nor fire onChange when disabled', async () => {
      const onChange = vi.fn();
      await render(<Checkbox label="Keep a copy" disabled onChange={onChange} />);

      const input = page.getByRole('checkbox', { name: 'Keep a copy' });
      await expect.element(input).toBeDisabled();
      await page.getByText('Keep a copy').click({ force: true });
      expect(onChange).not.toHaveBeenCalled();
      await expect.element(input).not.toBeChecked();
    });

    it('should skip a disabled checkbox when tabbing', async () => {
      await render(
        <>
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Enabled" />
        </>,
      );

      await userEvent.tab();
      await expect.element(page.getByRole('checkbox', { name: 'Enabled' })).toHaveFocus();
    });
  });

  describe('visual states', () => {
    it('should render a 20 x 20 control', async () => {
      await render(<Checkbox label="Keep a copy" />);

      const rect = getIcon('Keep a copy').getBoundingClientRect();
      expect(rect.width).toBeCloseTo(20, 1);
      expect(rect.height).toBeCloseTo(20, 1);
    });

    it('should draw a 15px box with a 1.67px stroke and 2.5px outer radius', async () => {
      await render(<Checkbox label="Keep a copy" />);

      const box = getIcon('Keep a copy').querySelector('rect') as SVGRectElement;
      const strokeWidth = Number.parseFloat(getComputedStyle(box).strokeWidth);
      expect(box.getBBox().width + strokeWidth).toBeCloseTo(15, 1);
      expect(box.getBBox().x - strokeWidth / 2).toBeCloseTo(2.5, 1);
      expect(strokeWidth).toBeCloseTo(1.67, 2);
      expect(Number(box.getAttribute('rx')) + strokeWidth / 2).toBeCloseTo(2.5, 1);
    });

    it('should paint the unchecked box with the selected color on hover', async () => {
      await render(<Checkbox label="Keep a copy" />);

      await userEvent.hover(page.getByText('Keep a copy'));
      const box = getIcon('Keep a copy').querySelector('rect') as SVGRectElement;
      await expect
        .poll(() => getComputedStyle(box).stroke)
        .toBe(resolveColorToken('--color-primary-regular'));
    });

    it('should keep the disabled box color on hover', async () => {
      await render(<Checkbox label="Keep a copy" disabled />);

      await userEvent.hover(page.getByText('Keep a copy'));
      const box = getIcon('Keep a copy').querySelector('rect') as SVGRectElement;
      expect(getComputedStyle(box).stroke).toBe(resolveColorToken('--color-gray0-disabled'));
    });

    it('should offer a 24 x 24 target around the 20px control', async () => {
      await render(<Checkbox aria-label="Select row" />);

      const target = page.getByRole('checkbox', { name: 'Select row' }).element();
      const rect = target.getBoundingClientRect();
      const icon = getIcon('Select row').getBoundingClientRect();
      expect(rect.width).toBeCloseTo(24, 1);
      expect(rect.height).toBeCloseTo(24, 1);
      expect(rect.left + rect.width / 2).toBeCloseTo(icon.left + icon.width / 2, 1);
    });

    it('should center the control on a single-line title', async () => {
      await render(<Checkbox label="Keep a copy" />);

      const icon = getIcon('Keep a copy').getBoundingClientRect();
      const title = page.getByText('Keep a copy').element().getBoundingClientRect();
      expect(icon.top + icon.height / 2).toBeCloseTo(title.top + title.height / 2, 0);
    });

    it('should top-align the control and the title when a description is present', async () => {
      await render(<Checkbox label="Keep a copy" description="Stored in the sent folder" />);

      const icon = getIcon('Keep a copy').getBoundingClientRect();
      const title = page.getByText('Keep a copy').element().getBoundingClientRect();
      expect(title.top).toBeCloseTo(icon.top, 0);
    });

    it.each([
      ['unchecked', {}, 'transparent', '--color-gray0-regular', '0'],
      [
        'checked',
        { defaultChecked: true },
        '--color-primary-regular',
        '--color-primary-regular',
        '1',
      ],
      ['unchecked disabled', { disabled: true }, 'transparent', '--color-gray0-disabled', '0'],
      [
        'checked disabled',
        { defaultChecked: true, disabled: true },
        '--color-primary-disabled',
        '--color-primary-disabled',
        '1',
      ],
    ])('should paint the %s box per spec', async (_state, props, fill, stroke, checkOpacity) => {
      await render(<Checkbox label="Keep a copy" {...props} />);

      const box = getIcon('Keep a copy').querySelector('rect') as SVGRectElement;
      const check = getIcon('Keep a copy').querySelector('path') as SVGPathElement;
      const expectedFill = fill === 'transparent' ? 'rgba(0, 0, 0, 0)' : resolveColorToken(fill);
      expect(getComputedStyle(box).fill).toBe(expectedFill);
      expect(getComputedStyle(box).stroke).toBe(resolveColorToken(stroke));
      expect(getComputedStyle(check).opacity).toBe(checkOpacity);
    });

    it('should draw a white check mark', async () => {
      await render(<Checkbox label="Keep a copy" defaultChecked />);

      const check = getIcon('Keep a copy').querySelector('path') as SVGPathElement;
      expect(getComputedStyle(check).stroke).toBe(resolveColorToken('--color-gray6-regular'));
    });

    it('should use Text/M for the title and Text/S Gray1 for the description', async () => {
      await render(<Checkbox label="Keep a copy" description="Stored in the sent folder" />);

      const title = getComputedStyle(page.getByText('Keep a copy').element());
      const description = getComputedStyle(page.getByText('Stored in the sent folder').element());
      expect(title.fontSize).toBe('16px');
      expect(title.color).toBe(resolveColorToken('--color-text-regular'));
      expect(description.fontSize).toBe('14px');
      expect(description.color).toBe(resolveColorToken('--color-gray1-focus'));
    });

    it('should grey out title and description when disabled', async () => {
      await render(
        <Checkbox label="Keep a copy" description="Stored in the sent folder" disabled />,
      );

      const disabledColor = resolveColorToken('--color-text-disabled');
      expect(getComputedStyle(page.getByText('Keep a copy').element()).color).toBe(disabledColor);
      expect(getComputedStyle(page.getByText('Stored in the sent folder').element()).color).toBe(
        disabledColor,
      );
    });

    it('should show a pointer cursor on the title and control, not on the description', async () => {
      await render(<Checkbox label="Keep a copy" description="Stored in the sent folder" />);

      const input = page.getByRole('checkbox', { name: 'Keep a copy' }).element();
      expect(getComputedStyle(page.getByText('Keep a copy').element()).cursor).toBe('pointer');
      expect(getComputedStyle(input).cursor).toBe('pointer');
      expect(
        getComputedStyle(page.getByText('Stored in the sent folder').element()).cursor,
      ).not.toBe('pointer');
    });

    it('should show the default cursor on the title and control when disabled', async () => {
      await render(<Checkbox label="Keep a copy" disabled />);

      const input = page.getByRole('checkbox', { name: 'Keep a copy' }).element();
      expect(getComputedStyle(page.getByText('Keep a copy').element()).cursor).toBe('default');
      expect(getComputedStyle(input).cursor).toBe('default');
    });

    it('should show a focus ring on keyboard focus', async () => {
      await render(<Checkbox label="Keep a copy" />);

      await userEvent.tab();
      expect(getComputedStyle(getIcon('Keep a copy')).outlineStyle).toBe('solid');
    });
  });

  describe('native passthrough', () => {
    it('should forward the ref and native props to the input', async () => {
      const ref = React.createRef<HTMLInputElement>();
      await render(<Checkbox label="Keep a copy" ref={ref} name="copy" data-testid="copy" />);

      expect(ref.current).toBe(page.getByRole('checkbox', { name: 'Keep a copy' }).element());
      expect(ref.current?.name).toBe('copy');
      expect(ref.current?.dataset.testid).toBe('copy');
    });

    it('should apply className and style to the root row, not to the input', async () => {
      await render(<Checkbox label="Keep a copy" className="custom" style={{ marginTop: 4 }} />);

      const input = page.getByRole('checkbox', { name: 'Keep a copy' }).element();
      const root = input.closest<HTMLElement>('.custom');
      expect(root).not.toBeNull();
      expect(root).not.toBe(input);
      expect(root?.style.marginTop).toBe('4px');
      expect(input.classList.contains('custom')).toBe(false);
    });
  });

  describe('indeterminate', () => {
    it('exposes the mixed state when indeterminate', async () => {
      await render(<Checkbox aria-label="All" indeterminate checked={false} onChange={vi.fn()} />);

      const checkbox = page.getByRole('checkbox', { name: 'All' });
      expect(checkbox.element()).toHaveProperty('indeterminate', true);
      await expect.element(checkbox).toBePartiallyChecked();
      await expect.element(checkbox).not.toHaveAttribute('aria-checked');
    });

    it('clears the mixed state when indeterminate turns false', async () => {
      const { rerender } = await render(
        <Checkbox aria-label="All" indeterminate checked={false} onChange={vi.fn()} />,
      );

      await rerender(
        <Checkbox aria-label="All" indeterminate={false} checked={false} onChange={vi.fn()} />,
      );

      const checkbox = page.getByRole('checkbox', { name: 'All' });
      expect(checkbox.element()).toHaveProperty('indeterminate', false);
      await expect.element(checkbox).not.toBePartiallyChecked();
    });

    it('draws a dash instead of the check mark', async () => {
      await render(<Checkbox aria-label="All" indeterminate checked={false} onChange={vi.fn()} />);

      const icon = getIcon('All');
      const dash = icon.querySelector('path:last-of-type');
      const check = icon.querySelector('path:first-of-type');
      expect(dash).not.toBe(check);
      expect(getComputedStyle(dash as Element).opacity).toBe('1');
      expect(getComputedStyle(check as Element).opacity).toBe('0');
      expect(getComputedStyle(icon.querySelector('rect') as Element).fill).toBe(
        resolveColorToken('--color-primary-regular'),
      );
    });

    it('keeps forwarding the ref to the input', async () => {
      const ref = React.createRef<HTMLInputElement>();
      await render(<Checkbox aria-label="All" indeterminate ref={ref} />);

      expect(ref.current).toBe(page.getByRole('checkbox', { name: 'All' }).element());
      expect(ref.current?.indeterminate).toBe(true);
    });
  });

  describe('accessible name typing', () => {
    it('accepts a label, an aria-label or an aria-labelledby as the name', async () => {
      await render(
        <>
          <span id="ext-name">External name</span>
          <Checkbox label="Visible name" />
          <Checkbox aria-label="Hidden name" />
          <Checkbox aria-labelledby="ext-name" />
        </>,
      );

      await expect.element(page.getByRole('checkbox', { name: 'Visible name' })).toBeVisible();
      await expect.element(page.getByRole('checkbox', { name: 'Hidden name' })).toBeVisible();
      await expect.element(page.getByRole('checkbox', { name: 'External name' })).toBeVisible();
    });

    it('rejects a checkbox without a name at compile time', () => {
      // @ts-expect-error -- a checkbox needs label, aria-label or aria-labelledby
      const nameless = <Checkbox checked onChange={vi.fn()} />;
      // @ts-expect-error -- an undefined label does not name the checkbox
      const undefinedLabel = <Checkbox label={undefined} />;

      expect(nameless.props).not.toHaveProperty('label');
      expect(undefinedLabel.props.label).toBeUndefined();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations', async () => {
      const { container } = await render(
        <>
          <Checkbox label="Keep a copy" />
          <Checkbox label="Notify" description="Send an email when done" />
          <Checkbox label="Archive" defaultChecked />
          <Checkbox aria-label="Select all rows" />
        </>,
      );

      expect(await getA11yViolations(container)).toEqual([]);
    });

    it('has no axe violations when disabled', async () => {
      const { container } = await render(
        <>
          <Checkbox label="Keep a copy" disabled />
          <Checkbox label="Archive" description="Old items" defaultChecked disabled />
        </>,
      );

      // A disabled control's description is part of an inactive component, exempt from contrast
      // by WCAG 1.4.3; axe can't infer that from aria-describedby.
      expect(
        await getA11yViolations(container, { rules: { 'color-contrast': { enabled: false } } }),
      ).toEqual([]);
    });
  });
});
