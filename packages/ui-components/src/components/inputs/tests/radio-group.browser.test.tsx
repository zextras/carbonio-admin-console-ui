/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations } from 'admin-ui-test-utils';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { Radio } from '../Radio';
import { RadioGroup } from '../RadioGroup';

type EditionGroupProps = {
  readonly legend?: string;
  readonly initialValue?: string;
  readonly onChange?: (value: string) => void;
  readonly disabled?: boolean;
};

const EditionGroup = ({
  legend = 'Edition',
  initialValue = 'mail',
  onChange,
  disabled,
}: EditionGroupProps) => {
  const [value, setValue] = useState<string | undefined>(initialValue);
  return (
    <RadioGroup
      legend={legend}
      value={value}
      disabled={disabled}
      onChange={(newValue) => {
        setValue(newValue);
        onChange?.(newValue);
      }}
    >
      <Radio value="mail" label="Email" description="Email and mobile apps" />
      <Radio value="workspace" label="Workspace" />
      <Radio value="custom" label="Custom" />
    </RadioGroup>
  );
};

describe('RadioGroup', () => {
  describe('semantics', () => {
    it('should expose a radiogroup named after the legend', async () => {
      await render(<EditionGroup />);

      await expect.element(page.getByRole('radiogroup', { name: 'Edition' })).toBeInTheDocument();
      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeChecked();
      await expect.element(page.getByRole('radio', { name: 'Workspace' })).not.toBeChecked();
    });

    it('should be named by aria-label when rendered without a legend', async () => {
      await render(
        <RadioGroup aria-label="Edition" value="mail" onChange={vi.fn()}>
          <Radio value="mail" label="Email" />
        </RadioGroup>,
      );

      await expect.element(page.getByRole('radiogroup', { name: 'Edition' })).toBeInTheDocument();
    });

    it('should link the radio description via aria-describedby', async () => {
      await render(<EditionGroup />);

      await expect
        .element(page.getByRole('radio', { name: 'Email' }))
        .toHaveAccessibleDescription('Email and mobile apps');
    });

    it('should give every radio of the group the same name', async () => {
      await render(<EditionGroup />);

      const names = page
        .getByRole('radio')
        .elements()
        .map((radio) => radio.getAttribute('name'));
      expect(new Set(names).size).toBe(1);
      expect(names[0]).toBeTruthy();
    });

    it('should use the name passed to the group', async () => {
      await render(
        <RadioGroup aria-label="Edition" name="edition" value="mail" onChange={vi.fn()}>
          <Radio value="mail" label="Email" />
        </RadioGroup>,
      );

      await expect
        .element(page.getByRole('radio', { name: 'Email' }))
        .toHaveAttribute('name', 'edition');
    });
  });

  describe('interaction', () => {
    it('should select a radio when its label is clicked', async () => {
      const onChange = vi.fn();
      await render(<EditionGroup onChange={onChange} />);

      await page.getByText('Workspace').click();
      await expect.element(page.getByRole('radio', { name: 'Workspace' })).toBeChecked();
      await expect.element(page.getByRole('radio', { name: 'Email' })).not.toBeChecked();
      expect(onChange).toHaveBeenCalledExactlyOnceWith('workspace');
    });

    it('should call the radio own onChange before the group onChange', async () => {
      const groupOnChange = vi.fn();
      const radioOnChange = vi.fn((e: React.ChangeEvent<HTMLInputElement>) => e.target.value);
      await render(
        <RadioGroup aria-label="Edition" value="mail" onChange={groupOnChange}>
          <Radio value="mail" label="Email" />
          <Radio value="workspace" label="Workspace" onChange={radioOnChange} />
        </RadioGroup>,
      );

      await page.getByText('Workspace').click();
      expect(radioOnChange.mock.results[0]?.value).toBe('workspace');
      expect(groupOnChange).toHaveBeenCalledExactlyOnceWith('workspace');
      expect(radioOnChange.mock.invocationCallOrder[0]).toBeLessThan(
        groupOnChange.mock.invocationCallOrder[0] ?? 0,
      );
    });

    it('should not fire onChange when the selected radio is clicked again', async () => {
      const onChange = vi.fn();
      await render(<EditionGroup onChange={onChange} />);

      await page.getByText('Email', { exact: true }).click();
      expect(onChange).not.toHaveBeenCalled();
      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeChecked();
    });

    it('should keep the controlled value when onChange does not update it', async () => {
      await render(
        <RadioGroup aria-label="Edition" value="mail" onChange={vi.fn()}>
          <Radio value="mail" label="Email" />
          <Radio value="workspace" label="Workspace" />
        </RadioGroup>,
      );

      await page.getByText('Workspace').click();
      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeChecked();
      await expect.element(page.getByRole('radio', { name: 'Workspace' })).not.toBeChecked();
    });

    it('should move the selection with Arrow keys', async () => {
      const onChange = vi.fn();
      await render(<EditionGroup onChange={onChange} />);

      await userEvent.tab();
      await expect.element(page.getByRole('radio', { name: 'Email' })).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect.element(page.getByRole('radio', { name: 'Workspace' })).toBeChecked();
      await expect.element(page.getByRole('radio', { name: 'Workspace' })).toHaveFocus();
      expect(onChange).toHaveBeenLastCalledWith('workspace');
    });

    it('should enter and leave the group with a single Tab stop', async () => {
      await render(
        <>
          <button type="button">Before</button>
          <EditionGroup />
          <button type="button">After</button>
        </>,
      );

      await userEvent.tab();
      await userEvent.tab();
      await expect.element(page.getByRole('radio', { name: 'Email' })).toHaveFocus();
      await userEvent.tab();
      await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
    });

    it('should show no selection and still be reachable by Tab when the value matches no radio', async () => {
      await render(<EditionGroup initialValue="unknown" />);

      const radios = page.getByRole('radio').elements();
      expect(radios.some((radio) => (radio as HTMLInputElement).checked)).toBe(false);
      await userEvent.tab();
      expect(radios).toContain(document.activeElement);
    });

    it('should keep a separate selection for each group on the same page', async () => {
      await render(
        <>
          <EditionGroup legend="First" />
          <EditionGroup legend="Second" />
        </>,
      );

      const second = page.getByRole('radiogroup', { name: 'Second' });
      await second.getByText('Workspace').click();
      await expect
        .element(
          page.getByRole('radiogroup', { name: 'First' }).getByRole('radio', { name: 'Email' }),
        )
        .toBeChecked();
      await expect.element(second.getByRole('radio', { name: 'Workspace' })).toBeChecked();
    });
  });

  describe('disabled', () => {
    it('should disable every radio when the group is disabled', async () => {
      const onChange = vi.fn();
      await render(<EditionGroup disabled onChange={onChange} />);

      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeDisabled();
      await expect.element(page.getByRole('radio', { name: 'Workspace' })).toBeDisabled();
      await expect.element(page.getByRole('radio', { name: 'Custom' })).toBeDisabled();
      await page.getByText('Workspace').click({ force: true });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should keep non-radio controls inside a disabled group enabled', async () => {
      const onToggle = vi.fn();
      await render(
        <RadioGroup aria-label="Edition" value="mail" onChange={vi.fn()} disabled>
          <Radio value="mail" label="Email" />
          <button type="button" onClick={onToggle}>
            Show details
          </button>
        </RadioGroup>,
      );

      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeDisabled();
      await expect.element(page.getByRole('button', { name: 'Show details' })).toBeEnabled();
      await page.getByRole('button', { name: 'Show details' }).click();
      expect(onToggle).toHaveBeenCalledOnce();
    });

    it('should disable only the radio marked disabled inside an enabled group', async () => {
      await render(
        <RadioGroup aria-label="Edition" value="mail" onChange={vi.fn()}>
          <Radio value="mail" label="Email" />
          <Radio value="workspace" label="Workspace" disabled />
        </RadioGroup>,
      );

      await expect.element(page.getByRole('radio', { name: 'Workspace' })).toBeDisabled();
      await expect.element(page.getByRole('radio', { name: 'Email' })).toBeEnabled();
    });
  });

  describe('layout', () => {
    it('should accept radios wrapped in other elements', async () => {
      const onChange = vi.fn();
      await render(
        <RadioGroup aria-label="Edition" value="mail" onChange={onChange}>
          <div>
            <Radio value="mail" label="Email" />
          </div>
          <div>
            <Radio value="workspace" label="Workspace" />
          </div>
        </RadioGroup>,
      );

      await page.getByText('Workspace').click();
      expect(onChange).toHaveBeenCalledExactlyOnceWith('workspace');
    });
  });

  describe('accessible name typing', () => {
    it('accepts a legend, an aria-label or an aria-labelledby as the name', async () => {
      await render(
        <>
          <span id="ext-name">External name</span>
          <RadioGroup legend="Visible name" value={undefined} onChange={vi.fn()}>
            <Radio value="a" label="A" />
          </RadioGroup>
          <RadioGroup aria-label="Hidden name" value={undefined} onChange={vi.fn()}>
            <Radio value="b" label="B" />
          </RadioGroup>
          <RadioGroup aria-labelledby="ext-name" value={undefined} onChange={vi.fn()}>
            <Radio value="c" label="C" />
          </RadioGroup>
        </>,
      );

      await expect.element(page.getByRole('radiogroup', { name: 'Visible name' })).toBeVisible();
      await expect.element(page.getByRole('radiogroup', { name: 'Hidden name' })).toBeVisible();
      await expect.element(page.getByRole('radiogroup', { name: 'External name' })).toBeVisible();
    });

    it('rejects a radio group without a name at compile time', () => {
      // @ts-expect-error -- a radio group needs legend, aria-label or aria-labelledby
      const nameless = <RadioGroup value="a" onChange={vi.fn()} />;
      // @ts-expect-error -- an undefined legend does not name the radio group
      const undefinedLegend = <RadioGroup legend={undefined} value="a" onChange={vi.fn()} />;

      expect(nameless.props).not.toHaveProperty('legend');
      expect(undefinedLegend.props.legend).toBeUndefined();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations', async () => {
      const { container } = await render(
        <>
          <EditionGroup />
          <RadioGroup aria-label="Frequency" value={undefined} onChange={vi.fn()}>
            <Radio value="daily" label="Daily" />
            <Radio value="weekly" label="Weekly" />
          </RadioGroup>
        </>,
      );

      expect(await getA11yViolations(container)).toEqual([]);
    });

    it('has no axe violations when disabled', async () => {
      const { container } = await render(<EditionGroup disabled />);

      // A disabled control's description is part of an inactive component, exempt from contrast
      // by WCAG 1.4.3; axe can't infer that from aria-describedby.
      expect(
        await getA11yViolations(container, { rules: { 'color-contrast': { enabled: false } } }),
      ).toEqual([]);
    });
  });
});
