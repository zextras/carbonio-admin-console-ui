/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import { useId } from 'react';

import { RadioGroupContext } from './radio-group-context';
import styles from './RadioGroup.module.css';

type RadioGroupProps<T extends string = string> = Omit<
  React.ComponentPropsWithRef<'fieldset'>,
  'onChange' | 'role'
> & {
  /** Selected value; the group is always controlled. `undefined` selects nothing. */
  value: T | undefined;
  /** Fired with the value of the radio the user selects. */
  onChange: (value: T) => void;
  /** Visible group title, rendered as <legend>. Without it, pass `aria-label` or `aria-labelledby`. */
  legend?: React.ReactNode;
  /** Shared native `name` of the radios; generated when omitted. */
  name?: string;
  /** Disables every radio of the group. */
  disabled?: boolean;
};

/**
 * Native `<fieldset role="radiogroup">` whose Radio children share one `name`,
 * so Arrow keys move the selection and Tab enters/leaves the group.
 */
const RadioGroup = <T extends string = string>({
  value,
  onChange,
  legend,
  name,
  disabled = false,
  className,
  children,
  ...rest
}: RadioGroupProps<T>) => {
  const generatedName = useId();
  const context = {
    name: name ?? generatedName,
    value,
    disabled,
    onChange: (selected: string) => onChange(selected as T),
  };

  return (
    <fieldset
      role="radiogroup"
      className={clsx(styles.group, className)}
      disabled={disabled}
      {...rest}
    >
      {legend !== undefined && legend !== null && (
        <legend className={styles.legend}>{legend}</legend>
      )}
      <RadioGroupContext.Provider value={context}>{children}</RadioGroupContext.Provider>
    </fieldset>
  );
};

export { RadioGroup };
export type { RadioGroupProps };
