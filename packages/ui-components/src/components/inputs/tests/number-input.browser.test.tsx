/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { NumberInput } from '../number-input';

const ControlledLimitInput = ({
  onValue,
}: {
  onValue: (value: string) => void;
}): React.JSX.Element => {
  const [value, setValue] = useState('');
  return (
    <NumberInput
      label="Limit"
      value={value}
      onChange={(v) => {
        setValue(v);
        onValue(v);
      }}
    />
  );
};

const limitInput = () => page.getByRole('spinbutton', { name: 'Limit' });
const clipboardSource = () => page.getByRole('textbox', { name: 'Clipboard source' });

type EditableLimitProps = {
  initialValue: string;
  allowDecimals?: boolean;
  pastedText?: string;
};

const EditableLimit = ({ initialValue, allowDecimals, pastedText = '' }: EditableLimitProps) => {
  const [value, setValue] = useState(initialValue);
  return (
    <>
      <NumberInput label="Limit" value={value} onChange={setValue} allowDecimals={allowDecimals} />
      <output aria-label="Received value">{value}</output>
      <textarea aria-label="Clipboard source" readOnly value={pastedText} />
    </>
  );
};

async function expectLimit(shown: number | null, received: string): Promise<void> {
  await expect.element(limitInput()).toHaveValue(shown);
  await expect
    .poll(() => page.getByRole('status', { name: 'Received value' }).element().textContent)
    .toBe(received);
}

async function replaceByPasting(): Promise<void> {
  await userEvent.tripleClick(clipboardSource());
  await userEvent.copy();
  await userEvent.tripleClick(limitInput());
  await userEvent.paste();
}

describe('NumberInput', () => {
  describe('number semantics', () => {
    it('renders a spinbutton whose accessible name is the label', async () => {
      await render(<NumberInput label="Limit" value="5" onChange={() => {}} />);

      await expect.element(page.getByRole('spinbutton', { name: 'Limit' })).toBeVisible();
    });

    it('sets type number and inputMode numeric on the input', async () => {
      await render(<NumberInput label="Limit" value="" onChange={() => {}} />);

      const input = page.getByRole('spinbutton', { name: 'Limit' });
      await expect.element(input).toHaveAttribute('type', 'number');
      await expect.element(input).toHaveAttribute('inputmode', 'numeric');
    });
  });

  describe('value handling', () => {
    it('renders the controlled value', async () => {
      await render(<NumberInput label="Limit" value="42" onChange={() => {}} />);

      const input = (await page
        .getByRole('spinbutton', { name: 'Limit' })
        .element()) as HTMLInputElement;
      expect(input.value).toBe('42');
    });

    it('fires onChange with the sanitized string and stays controlled while typing', async () => {
      const changes: Array<string> = [];
      await render(<ControlledLimitInput onValue={(v) => changes.push(v)} />);

      await userEvent.type(page.getByRole('spinbutton', { name: 'Limit' }), '123');

      const input = (await page
        .getByRole('spinbutton', { name: 'Limit' })
        .element()) as HTMLInputElement;
      expect(input.value).toBe('123');
      expect(changes).toEqual(['1', '12', '123']);
    });

    it('collapses leading zeros while typing', async () => {
      const changes: Array<string> = [];
      await render(<ControlledLimitInput onValue={(v) => changes.push(v)} />);

      await userEvent.type(page.getByRole('spinbutton', { name: 'Limit' }), '007');

      const input = (await page
        .getByRole('spinbutton', { name: 'Limit' })
        .element()) as HTMLInputElement;
      expect(input.value).toBe('7');
      expect(changes).toEqual(['0', '0', '7']);
    });

    it('drops non-digit characters while typing', async () => {
      const changes: Array<string> = [];
      await render(<ControlledLimitInput onValue={(v) => changes.push(v)} />);

      await userEvent.type(page.getByRole('spinbutton', { name: 'Limit' }), '1e5');

      const input = (await page
        .getByRole('spinbutton', { name: 'Limit' })
        .element()) as HTMLInputElement;
      expect(input.value).toBe('15');
      expect(changes.every((change) => /^[\d]*$/.test(change))).toBe(true);
    });

    it('passes the empty string through when the field is cleared', async () => {
      const changes: Array<string> = [];
      const ControlledLimitInput = (): React.JSX.Element => {
        const [value, setValue] = useState('7');
        return (
          <NumberInput
            label="Limit"
            value={value}
            onChange={(v) => {
              setValue(v);
              changes.push(v);
            }}
          />
        );
      };
      await render(<ControlledLimitInput />);

      await userEvent.fill(page.getByRole('spinbutton', { name: 'Limit' }), '');

      const input = (await page
        .getByRole('spinbutton', { name: 'Limit' })
        .element()) as HTMLInputElement;
      expect(input.value).toBe('');
      expect(changes).toEqual(['']);
    });
  });

  describe('characters that are not allowed', () => {
    it.each([
      ['e', false],
      ['+', false],
      ['-', false],
      ['e', true],
      ['+', true],
      ['-', true],
    ])('keeps the value when %s is typed, with allowDecimals %s', async (key, allowDecimals) => {
      await render(<EditableLimit initialValue="5" allowDecimals={allowDecimals} />);

      await userEvent.type(limitInput(), `{End}${key}`);

      await expectLimit(5, '5');
    });

    it.each(['1e3', '-3', '1.5', '5 GB'])('keeps the value when %s is pasted', async (text) => {
      await render(<EditableLimit initialValue="7" pastedText={text} />);

      await replaceByPasting();

      await expectLimit(7, '7');
    });

    it.each(['1e3', '-3', '5 GB'])(
      'keeps the value when %s is pasted and decimals are allowed',
      async (text) => {
        await render(<EditableLimit initialValue="7" pastedText={text} allowDecimals />);

        await replaceByPasting();

        await expectLimit(7, '7');
      },
    );

    it('accepts a pasted number with spaces around it', async () => {
      await render(<EditableLimit initialValue="7" pastedText=" 42 " />);

      await replaceByPasting();

      await expectLimit(42, '42');
    });
  });

  describe('decimals', () => {
    it.each([
      ['1.5', 1.5],
      ['0.05', 0.05],
      ['1.05', 1.05],
    ])('accepts %s typed digit by digit', async (text, shown) => {
      await render(<EditableLimit initialValue="" allowDecimals />);

      await userEvent.type(limitInput(), text);

      await expectLimit(shown, text);
    });

    it('accepts a pasted decimal', async () => {
      await render(<EditableLimit initialValue="7" pastedText="1.5" allowDecimals />);

      await replaceByPasting();

      await expectLimit(1.5, '1.5');
    });

    it('is valid for the browser while a decimal is typed', async () => {
      await render(<EditableLimit initialValue="" allowDecimals />);

      await userEvent.type(limitInput(), '1.5');

      await expectLimit(1.5, '1.5');
      await expect.element(limitInput()).toBeValid();
    });

    it('asks for a keyboard with the decimal separator', async () => {
      await render(<EditableLimit initialValue="" allowDecimals />);

      await expect.element(limitInput()).toHaveAttribute('inputmode', 'decimal');
    });

    it('clears a decimal point without digits when the field is left', async () => {
      await render(<EditableLimit initialValue="" allowDecimals />);

      await userEvent.type(limitInput(), '.');
      await expect.element(limitInput()).toBeInvalid();
      await userEvent.tab();

      await expect.element(limitInput()).toBeValid();
      await expectLimit(null, '');
    });
  });

  describe('plain input feature forwarding', () => {
    it('marks the field invalid and links the description via aria-describedby', async () => {
      await render(
        <NumberInput
          label="Limit"
          value=""
          onChange={() => {}}
          hasError
          description="Invalid limit"
        />,
      );

      const input = page.getByRole('spinbutton', { name: 'Limit' });
      await expect.element(input).toHaveAttribute('aria-invalid', 'true');

      const inputElement = await input.element();
      const describedBy = inputElement.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      expect(document.getElementById(describedBy as string)?.textContent).toBe('Invalid limit');
    });

    it('disables the field', async () => {
      await render(<NumberInput label="Limit" value="3" onChange={() => {}} disabled />);

      await expect.element(page.getByRole('spinbutton', { name: 'Limit' })).toBeDisabled();
    });

    it('renders a custom icon inside the field box', async () => {
      await render(
        <NumberInput label="Limit" value="" onChange={() => {}} icon={<span>custom icon</span>} />,
      );

      const customIcon = await page.getByText('custom icon').element();
      const input = await page.getByRole('spinbutton', { name: 'Limit' }).element();
      const box = input.parentElement as HTMLElement;
      expect(box.contains(customIcon)).toBe(true);
    });
  });

  describe('chip', () => {
    it('renders the chip inside the field box and links it via aria-describedby', async () => {
      await render(<NumberInput label="Limit" value="" onChange={() => {}} chip="Inherited" />);

      const input = (await page
        .getByRole('spinbutton', { name: 'Limit' })
        .element()) as HTMLInputElement;
      const box = input.parentElement as HTMLElement;
      const describedBy = input.getAttribute('aria-describedby');
      const chip = document.getElementById(describedBy as string);
      expect(chip?.textContent).toBe('Inherited');
      expect(box.contains(chip as Node)).toBe(true);
    });
  });
});
