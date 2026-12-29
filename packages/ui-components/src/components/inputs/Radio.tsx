/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import { useContext, useId } from 'react';

import type { ControlName } from './accessible-name';
import styles from './Radio.module.css';
import { RadioGroupContext, type RadioGroupContextValue } from './radio-group-context';
import rowStyles from './selection-row.module.css';
import { hasContent, SelectionRowText } from './selection-row-text';

/**
 * Native input props plus a required accessible name: `label` (visible title, rendered as the
 * clickable <label>), `aria-label` or `aria-labelledby`.
 */
type RadioProps = Omit<
  React.ComponentPropsWithRef<'input'>,
  'type' | 'id' | 'value' | 'aria-label' | 'aria-labelledby'
> & {
  /** Native value; inside a RadioGroup it is compared with the group value. */
  value: string;
  /** Non-interactive secondary text under the title, linked via aria-describedby. */
  description?: React.ReactNode;
} & ControlName;

type GroupBoundProps = Pick<
  React.ComponentPropsWithRef<'input'>,
  'name' | 'checked' | 'disabled' | 'onChange'
>;

function bindToGroup(
  group: RadioGroupContextValue | null,
  value: string,
  own: GroupBoundProps,
): GroupBoundProps {
  if (group === null) {
    return own;
  }
  return {
    name: group.name,
    checked: group.value === value,
    disabled: own.disabled === true || group.disabled,
    onChange: (event) => {
      own.onChange?.(event);
      group.onChange(value);
    },
  };
}

/**
 * Accessible radio built on a native `<input type="radio">`.
 * Inside a RadioGroup it takes `name`, `checked` and `disabled` from the group, so the browser
 * handles Arrow keys and Tab for the whole group.
 * `className` and `style` are applied to the row; `ref` and every other prop go to the input.
 */
const Radio = ({
  label,
  description,
  value,
  name,
  checked,
  disabled,
  onChange,
  className,
  style,
  'aria-describedby': callerDescribedBy,
  ...rest
}: RadioProps) => {
  const group = useContext(RadioGroupContext);
  const inputId = useId();
  const descriptionId = useId();
  const hasLabel = hasContent(label);
  const hasDescription = hasContent(description);
  const describedBy = clsx(callerDescribedBy, hasDescription && descriptionId);
  const bound = bindToGroup(group, value, { name, checked, disabled, onChange });

  return (
    <div
      className={clsx(rowStyles.root, styles.root, className)}
      style={style}
      data-disabled={bound.disabled === true ? true : undefined}
    >
      <span className={rowStyles.control}>
        <input
          {...rest}
          {...bound}
          id={inputId}
          type="radio"
          value={value}
          className={clsx(rowStyles.input, styles.input)}
          aria-describedby={describedBy || undefined}
        />
        <svg
          className={clsx(rowStyles.icon, styles.icon)}
          viewBox="0 0 20 20"
          aria-hidden="true"
          focusable="false"
        >
          <circle className={styles.ring} cx="10" cy="10" r="7.5" />
          <circle className={styles.dot} cx="10" cy="10" r="4.17" />
        </svg>
      </span>
      {(hasLabel || hasDescription) && (
        <SelectionRowText
          inputId={inputId}
          descriptionId={descriptionId}
          label={label}
          description={description}
        />
      )}
    </div>
  );
};

export { Radio };
export type { RadioProps };
