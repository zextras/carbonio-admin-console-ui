/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import { useId } from 'react';

import type { GroupName } from './accessible-name';
import { RadioGroupContext } from './radio-group-context';
import styles from './RadioGroup.module.css';

/**
 * Fieldset props plus a required accessible name: `legend` (visible group title, rendered as
 * <legend>), `aria-label` or `aria-labelledby`.
 */
type RadioGroupProps<T extends string = string> = Omit<
  React.ComponentPropsWithRef<'fieldset'>,
  'onChange' | 'role' | 'aria-label' | 'aria-labelledby'
> & {
  /** Selected value; the group is always controlled. `undefined` selects nothing. */
  value: T | undefined;
  /** Fired with the value of the radio the user selects. */
  onChange: (value: T) => void;
  /** Shared native `name` of the radios; generated when omitted. */
  name?: string;
  /**
   * Disables every radio of the group. Other controls placed inside the group (e.g. a details
   * toggle) stay enabled, so neither the native fieldset `disabled` nor `aria-disabled`
   * (which ARIA propagates to every descendant) is set on the group.
   */
  disabled?: boolean;
} & GroupName;

/**
 * Native `<fieldset role="radiogroup">` whose Radio children share one `name`,
 * so Arrow keys move the selection and Tab enters/leaves the group.
 *
 * The group resets the fieldset box (margin, padding, border) and sets the gap between radios in
 * its CSS module, which wins over Tailwind utilities (they live in a cascade layer). For outer
 * spacing wrap the group in an element; for a custom layout of the options wrap the children.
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
    <fieldset role="radiogroup" className={clsx(styles.group, className)} {...rest}>
      {legend !== undefined && legend !== null && (
        <legend className={styles.legend}>{legend}</legend>
      )}
      <RadioGroupContext.Provider value={context}>{children}</RadioGroupContext.Provider>
    </fieldset>
  );
};

export { RadioGroup };
export type { RadioGroupProps };
