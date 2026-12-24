/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import '../../../web-components/ds-icon';

import clsx from 'clsx';
import React, { useEffect, useRef, useState } from 'react';

import { resolveThemeColor } from '../../../theme/theme-utils';
import { type IconName } from '../../../web-components/icon-registry';
import { Button } from '../../basic/button/button';
import styles from './snackbar.module.css';

const icons: Record<'success' | 'info' | 'warning' | 'error', IconName> = {
  success: 'CheckmarkOutline',
  info: 'InfoOutline',
  warning: 'AlertTriangleOutline',
  error: 'CloseCircleOutline',
};

type SnackbarProps = {
  /** Snackbar severity */
  severity?: 'success' | 'info' | 'warning' | 'error';
  /** Snackbar text message */
  label: string;
  /** Text of the action button; without it the snackbar has no action button. */
  actionLabel?: string;
  /** Action button click handler; defaults to `onClose`. */
  onActionClick?: () => void;
  /** Text of a separate close button shown after the action; without it there is none. */
  closeLabel?: string;
  /** Called when the snackbar should go away (auto-hide, the close button, or the action without `onActionClick`). */
  onClose: () => void;
  /** Auto-hide delay in milliseconds; without it the snackbar stays until dismissed. */
  autoHideTimeout?: number;
};

const Snackbar = ({
  severity = 'info',
  label,
  actionLabel,
  onActionClick,
  closeLabel,
  onClose,
  autoHideTimeout,
}: SnackbarProps) => {
  const hasButtons = actionLabel !== undefined || closeLabel !== undefined;
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const isPaused = isHovered || hasFocusWithin;
  /** Time left before auto-hide; consumed while the timer runs, frozen while paused. */
  const remainingTimeRef = useRef(autoHideTimeout ?? 0);

  const enableTimeout = autoHideTimeout !== undefined;

  useEffect(() => {
    if (!enableTimeout || isPaused) {
      return undefined;
    }
    const startedAt = Date.now();
    const timeout = setTimeout(() => {
      onClose();
    }, remainingTimeRef.current);
    return (): void => {
      clearTimeout(timeout);
      remainingTimeRef.current = Math.max(0, remainingTimeRef.current - (Date.now() - startedAt));
    };
  }, [onClose, enableTimeout, isPaused]);

  return (
    <div
      className={styles.snackContainer}
      style={
        {
          '--snackbar-background-color': resolveThemeColor(severity, 'regular'),
          '--snackbar-progress-color': resolveThemeColor(severity, 'active'),
        } as React.CSSProperties
      }
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setHasFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHasFocusWithin(false);
        }
      }}
    >
      <div className={clsx(styles.content, !hasButtons && styles.contentWithoutAction)}>
        <ds-icon
          className={styles.icon}
          size="large"
          icon={icons[severity]}
          color="on-status"
          aria-hidden="true"
        ></ds-icon>
        <div className={styles.body}>
          <ds-text
            className={styles.label}
            as="span"
            color="on-status"
            size="medium"
            overflow={'break-word'}
          >
            {label}
          </ds-text>
          {hasButtons && (
            <div className={styles.action}>
              {actionLabel !== undefined && (
                <Button
                  label={actionLabel}
                  type="ghost"
                  color="on-status"
                  onClick={onActionClick ?? onClose}
                />
              )}
              {closeLabel !== undefined && (
                <Button label={closeLabel} type="ghost" color="on-status" onClick={onClose} />
              )}
            </div>
          )}
        </div>
      </div>
      {enableTimeout && (
        <div
          className={styles.progressBar}
          style={{
            animationDuration: `${autoHideTimeout}ms`,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        />
      )}
    </div>
  );
};

export type { SnackbarProps };
export { Snackbar };
