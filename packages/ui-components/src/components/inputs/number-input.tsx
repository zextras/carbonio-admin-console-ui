/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { TextInput, type TextInputProps } from './text-input';

const DIGITS_TEXT = /^\s*\d*\s*$/;
const DECIMAL_TEXT = /^\s*\d*[.,]?\d*\s*$/;

function sanitizeNumberValue(raw: string, allowDecimals = false): string {
  const text = raw.replaceAll(allowDecimals ? /[^\d.]/g : /\D/g, '');
  return text.replace(/^0+(?=\d)/, '');
}

function createTextFilterRef(allowedText: RegExp) {
  return function filterText(input: HTMLInputElement | null) {
    function refuseText(event: InputEvent): void {
      if (event.data !== null && !allowedText.test(event.data)) {
        event.preventDefault();
      }
    }
    input?.addEventListener('beforeinput', refuseText);
    return () => {
      input?.removeEventListener('beforeinput', refuseText);
    };
  };
}

const digitsFilterRef = createTextFilterRef(DIGITS_TEXT);
const decimalFilterRef = createTextFilterRef(DECIMAL_TEXT);

export type NumberInputProps = Omit<
  TextInputProps,
  'type' | 'value' | 'onChange' | 'inputMode' | 'step' | 'ref'
> & {
  value: string | number;
  onChange: (value: string) => void;
  allowDecimals?: boolean;
};

export const NumberInput = ({
  value,
  onChange,
  onBlur,
  allowDecimals = false,
  ...rest
}: NumberInputProps) => (
  <TextInput
    ref={allowDecimals ? decimalFilterRef : digitsFilterRef}
    type="number"
    inputMode={allowDecimals ? 'decimal' : 'numeric'}
    step={allowDecimals ? 'any' : undefined}
    value={value}
    onChange={(e) => {
      onChange(sanitizeNumberValue(e.target.value, allowDecimals));
    }}
    onBlur={(e) => {
      if (e.currentTarget.validity.badInput) {
        e.currentTarget.value = '';
      }
      onBlur?.(e);
    }}
    {...rest}
  />
);

export { sanitizeNumberValue };
