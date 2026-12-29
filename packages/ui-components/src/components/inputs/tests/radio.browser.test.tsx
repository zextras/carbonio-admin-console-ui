/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations } from 'admin-ui-test-utils';
import React from 'react';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { Radio } from '../Radio';

function resolveColorToken(token: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}

function getIcon(name: string): SVGSVGElement {
  const input = page.getByRole('radio', { name }).element();
  return input.nextElementSibling as SVGSVGElement;
}

describe('Radio', () => {
  describe('visual states', () => {
    it('should render a 20 x 20 control', async () => {
      await render(<Radio value="mail" label="Email" />);

      const rect = getIcon('Email').getBoundingClientRect();
      expect(rect.width).toBeCloseTo(20, 1);
      expect(rect.height).toBeCloseTo(20, 1);
    });

    it('should draw a 16.67px ring with a 1.67px stroke and an 8.33px dot', async () => {
      await render(<Radio value="mail" label="Email" defaultChecked />);

      const [ringEl, dotEl] = getIcon('Email').querySelectorAll('circle');
      const strokeWidth = Number.parseFloat(getComputedStyle(ringEl).strokeWidth);
      expect(strokeWidth).toBeCloseTo(1.67, 2);
      expect(2 * Number(ringEl.getAttribute('r')) + strokeWidth).toBeCloseTo(16.67, 1);
      expect(2 * Number(dotEl.getAttribute('r'))).toBeCloseTo(8.33, 1);
    });

    it('should paint the unchecked ring with the selected color on hover', async () => {
      await render(<Radio value="mail" label="Email" />);

      await userEvent.hover(page.getByText('Email', { exact: true }));
      const [ringEl] = getIcon('Email').querySelectorAll('circle');
      await expect
        .poll(() => getComputedStyle(ringEl).stroke)
        .toBe(resolveColorToken('--color-primary-regular'));
    });

    it('should offer a 24 x 24 target around the 20px control', async () => {
      await render(<Radio value="mail" label="Email" />);

      const rect = page.getByRole('radio', { name: 'Email' }).element().getBoundingClientRect();
      expect(rect.width).toBeCloseTo(24, 1);
      expect(rect.height).toBeCloseTo(24, 1);
    });

    it('should center the control on a single-line title', async () => {
      await render(<Radio value="mail" label="Email" />);

      const icon = getIcon('Email').getBoundingClientRect();
      const title = page.getByText('Email', { exact: true }).element().getBoundingClientRect();
      expect(icon.top + icon.height / 2).toBeCloseTo(title.top + title.height / 2, 0);
    });

    it.each([
      ['unchecked', {}, '--color-gray0-regular', '0', '--color-primary-regular'],
      [
        'checked',
        { defaultChecked: true },
        '--color-primary-regular',
        '1',
        '--color-primary-regular',
      ],
      [
        'unchecked disabled',
        { disabled: true },
        '--color-gray0-disabled',
        '0',
        '--color-primary-regular',
      ],
      [
        'checked disabled',
        { defaultChecked: true, disabled: true },
        '--color-primary-disabled',
        '1',
        '--color-primary-disabled',
      ],
    ])(
      'should paint the %s ring and dot per spec',
      async (_state, props, ring, dotOpacity, dot) => {
        await render(<Radio value="mail" label="Email" {...props} />);

        const [ringEl, dotEl] = getIcon('Email').querySelectorAll('circle');
        expect(getComputedStyle(ringEl).stroke).toBe(resolveColorToken(ring));
        expect(getComputedStyle(dotEl).opacity).toBe(dotOpacity);
        expect(getComputedStyle(dotEl).fill).toBe(resolveColorToken(dot));
      },
    );

    it('should use Text/M for the title and Text/S Gray1 for the description', async () => {
      await render(<Radio value="mail" label="Email" description="Email and mobile apps" />);

      const title = getComputedStyle(page.getByText('Email', { exact: true }).element());
      const description = getComputedStyle(page.getByText('Email and mobile apps').element());
      expect(title.fontSize).toBe('16px');
      expect(title.color).toBe(resolveColorToken('--color-text-regular'));
      expect(description.fontSize).toBe('14px');
      expect(description.color).toBe(resolveColorToken('--color-gray1-focus'));
    });

    it('should grey out title and description when disabled', async () => {
      await render(
        <Radio value="mail" label="Email" description="Email and mobile apps" disabled />,
      );

      const disabledColor = resolveColorToken('--color-text-disabled');
      expect(getComputedStyle(page.getByText('Email', { exact: true }).element()).color).toBe(
        disabledColor,
      );
      expect(getComputedStyle(page.getByText('Email and mobile apps').element()).color).toBe(
        disabledColor,
      );
    });

    it('should show the default cursor on the title and control when disabled', async () => {
      await render(<Radio value="mail" label="Email" disabled />);

      const input = page.getByRole('radio', { name: 'Email' }).element();
      expect(getComputedStyle(page.getByText('Email', { exact: true }).element()).cursor).toBe(
        'default',
      );
      expect(getComputedStyle(input).cursor).toBe('default');
    });

    it('should show a round focus ring on keyboard focus', async () => {
      await render(<Radio value="mail" label="Email" />);

      await userEvent.tab();
      const icon = getComputedStyle(getIcon('Email'));
      expect(icon.outlineStyle).toBe('solid');
      expect(icon.borderRadius).toBe('50%');
    });
  });

  describe('native passthrough', () => {
    it('should forward the ref and native props to the input', async () => {
      const ref = React.createRef<HTMLInputElement>();
      await render(<Radio label="Email" ref={ref} name="edition" value="mail" />);

      expect(ref.current).toBe(page.getByRole('radio', { name: 'Email' }).element());
      expect(ref.current?.name).toBe('edition');
      expect(ref.current?.value).toBe('mail');
    });

    it('should apply className and style to the root row, not to the input', async () => {
      await render(
        <Radio value="mail" label="Email" className="custom" style={{ marginTop: 4 }} />,
      );

      const input = page.getByRole('radio', { name: 'Email' }).element();
      const root = input.closest<HTMLElement>('.custom');
      expect(root).not.toBeNull();
      expect(root).not.toBe(input);
      expect(root?.style.marginTop).toBe('4px');
    });
  });

  describe('semantics', () => {
    it('should name the radio by its label and describe it by its description', async () => {
      await render(<Radio value="mail" label="Email" description="Email and mobile apps" />);

      await expect
        .element(page.getByRole('radio', { name: 'Email' }))
        .toHaveAccessibleDescription('Email and mobile apps');
    });

    it('should accept a rich label and select the radio when it is clicked', async () => {
      await render(
        <Radio
          value="mail"
          name="edition"
          label={
            <span>
              Send as <strong>john@example.com</strong>
            </span>
          }
        />,
      );

      await page.getByText('john@example.com').click();
      await expect
        .element(page.getByRole('radio', { name: 'Send as john@example.com' }))
        .toBeChecked();
    });
  });

  describe('standalone', () => {
    it('should start checked from defaultChecked outside a group', async () => {
      await render(<Radio value="mail" label="Email" defaultChecked />);

      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeChecked();
    });

    it('should behave as a native radio set when sharing a name outside a group', async () => {
      await render(
        <>
          <Radio name="color" value="red" label="Red" defaultChecked />
          <Radio name="color" value="blue" label="Blue" />
        </>,
      );

      await page.getByText('Blue').click();
      await expect.element(page.getByRole('radio', { name: 'Blue' })).toBeChecked();
      await expect.element(page.getByRole('radio', { name: 'Red' })).not.toBeChecked();
    });
  });

  describe('accessible name typing', () => {
    it('accepts a label, an aria-label or an aria-labelledby as the name', async () => {
      await render(
        <>
          <span id="ext-name">External name</span>
          <Radio name="n" value="a" label="Visible name" />
          <Radio name="n" value="b" aria-label="Hidden name" />
          <Radio name="n" value="c" aria-labelledby="ext-name" />
        </>,
      );

      await expect.element(page.getByRole('radio', { name: 'Visible name' })).toBeVisible();
      await expect.element(page.getByRole('radio', { name: 'Hidden name' })).toBeVisible();
      await expect.element(page.getByRole('radio', { name: 'External name' })).toBeVisible();
    });

    it('rejects a radio without a name at compile time', () => {
      // @ts-expect-error -- a radio needs label, aria-label or aria-labelledby
      const nameless = <Radio value="a" />;
      // @ts-expect-error -- an undefined label does not name the radio
      const undefinedLabel = <Radio value="a" label={undefined} />;

      expect(nameless.props).not.toHaveProperty('label');
      expect(undefinedLabel.props.label).toBeUndefined();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations', async () => {
      const { container } = await render(
        <>
          <Radio name="channel" value="mail" label="Email" defaultChecked />
          <Radio name="channel" value="sms" label="SMS" description="Carrier charges may apply" />
          <Radio name="channel" value="none" aria-label="None" />
        </>,
      );

      expect(await getA11yViolations(container)).toEqual([]);
    });

    it('has no axe violations when disabled', async () => {
      const { container } = await render(
        <>
          <Radio name="channel" value="mail" label="Email" defaultChecked disabled />
          <Radio name="channel" value="sms" label="SMS" description="Unavailable" disabled />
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
