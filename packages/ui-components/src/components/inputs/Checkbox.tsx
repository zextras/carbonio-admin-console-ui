/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import { useId, useLayoutEffect, useRef } from 'react';

import type { ControlName } from './accessible-name';
import styles from './Checkbox.module.css';
import rowStyles from './selection-row.module.css';
import { hasContent, SelectionRowText } from './selection-row-text';

/**
 * Native input props plus a required accessible name: `label` (visible title, rendered as the
 * clickable <label>), `aria-label` or `aria-labelledby`.
 */
export type CheckboxProps = Omit<
  React.ComponentPropsWithRef<'input'>,
  'type' | 'id' | 'aria-label' | 'aria-labelledby'
> & {
  /** Non-interactive secondary text under the title, linked via aria-describedby. */
  description?: React.ReactNode;
  /**
   * Shows the mixed state (e.g. "select all" with only some rows selected). Synced to the native
   * `indeterminate` property, which exposes "mixed" to assistive technologies.
   */
  indeterminate?: boolean;
} & ControlName;

/**
 * Gives `node` to a caller's ref (callback or object) and returns the matching cleanup.
 * Assigning `current` is how React's ref contract works, so the object ref is written here.
 */
function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null): (() => void) | undefined {
  if (typeof ref === 'function') {
    const cleanup = ref(node);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = node;
    return () => {
      ref.current = null;
    };
  }
  return undefined;
}

/**
 * Accessible checkbox built on a native `<input type="checkbox">`.
 * Only the control and the title toggle it; the description is not clickable.
 * `className` and `style` are applied to the row; `ref` and every other prop go to the input.
 */
export const Checkbox = ({
  label,
  description,
  disabled,
  className,
  style,
  'aria-describedby': callerDescribedBy,
  indeterminate = false,
  ref,
  ...rest
}: CheckboxProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const descriptionId = useId();
  const hasLabel = hasContent(label);
  const hasDescription = hasContent(description);
  const describedBy = clsx(callerDescribedBy, hasDescription && descriptionId);

  // `indeterminate` has no HTML attribute. Synced on every render, because a click clears it natively.
  useLayoutEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  });

  return (
    <div
      className={clsx(rowStyles.root, styles.root, className)}
      style={style}
      data-disabled={disabled === true ? true : undefined}
    >
      <span className={rowStyles.control}>
        <input
          ref={(node) => {
            inputRef.current = node;
            return assignRef(ref, node);
          }}
          id={inputId}
          type="checkbox"
          className={clsx(rowStyles.input, styles.input)}
          disabled={disabled}
          aria-describedby={describedBy || undefined}
          {...rest}
        />
        <svg
          className={clsx(rowStyles.icon, styles.icon)}
          viewBox="0 0 20 20"
          aria-hidden="true"
          focusable="false"
        >
          <rect className={styles.box} x="3.33" y="3.33" width="13.33" height="13.33" rx="1.67" />
          <path className={styles.check} d="M7.08 9.91 9.11 12.23 12.92 7.49" />
          <path className={styles.dash} d="M6.67 10h6.66" />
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
