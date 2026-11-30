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
import { TIMERS } from '../../constants';
import { Portal } from '../../utilities/Portal';
import { Transition } from '../../utilities/Transition';
import styles from './snackbar.module.css';

const icons: Record<'success' | 'info' | 'warning' | 'error', IconName> = {
  success: 'CheckmarkOutline',
  info: 'InfoOutline',
  warning: 'AlertTriangleOutline',
  error: 'CloseCircleOutline',
};

type SnackbarProps = {
  /** Whether to show the Snackbar or not */
  open?: boolean;
  /** Snackbar severity */
  severity?: 'success' | 'info' | 'warning' | 'error';
  /** Snackbar text message */
  label: string | React.ReactElement;
  /** Snackbar button text */
  actionLabel?: string;
  /** Button's click callback */
  onActionClick?: () => void;
  /** Callback to handle Snackbar closing */
  onClose?: () => void;
  /** Disable the autoHide functionality */
  disableAutoHide?: boolean;
  /** Hide the button in the Snackbar */
  hideButton?: boolean;
  /** zIndex of the snackbar */
  zIndex?: number;
  /** autoHide timing in milliseconds */
  autoHideTimeout?: number;
  /** Window object to use as reference to determine the screenMode */
  target?: Window;
  /** Flag to disable the Portal implementation */
  disablePortal?: boolean;
  /** Show a progress bar for the auto-hide timeout counter. */
  progressBar?: boolean;
  ref?: React.Ref<HTMLDivElement>;
};

const Snackbar = ({
  open = false,
  severity = 'info',
  label,
  disableAutoHide = false,
  hideButton = false,
  actionLabel = 'Ok',
  onActionClick,
  onClose,
  zIndex = 1000,
  autoHideTimeout = TIMERS.SNACKBAR.DEFAULT_HIDE_TIMEOUT,
  disablePortal = false,
  progressBar = true,
  ref,
}: SnackbarProps) => {
  const handleClick = () => {
    if (onActionClick) {
      onActionClick();
    } else {
      onClose?.();
    }
  };

  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const isPaused = isHovered || hasFocusWithin;
  /** Time left before auto-hide; consumed while the timer runs, frozen while paused. */
  const remainingTimeRef = useRef(autoHideTimeout);

  const enableTimeout = open && !disableAutoHide && onClose !== undefined;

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
    <Portal show={open} disablePortal={disablePortal}>
      <Transition ref={ref} type="fade-in-right">
        <div
          className={styles.snackContainer}
          style={
            {
              '--snackbar-z-index': zIndex,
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
          <div className={clsx(styles.content, hideButton && styles.contentWithoutAction)}>
            <ds-icon
              className={styles.icon}
              size="large"
              icon={icons[severity]}
              color="gray6"
              aria-hidden="true"
            ></ds-icon>
            <div className={styles.body}>
              <ds-text
                className={styles.label}
                as="span"
                color="gray6"
                size="medium"
                overflow={'break-word'}
              >
                {label}
              </ds-text>
              {!hideButton && (
                <div className={styles.action}>
                  <Button label={actionLabel} type="ghost" color="gray6" onClick={handleClick} />
                </div>
              )}
            </div>
          </div>
          {enableTimeout && progressBar && (
            <div
              className={styles.progressBar}
              style={{
                animationDuration: `${autoHideTimeout}ms`,
                animationPlayState: isPaused ? 'paused' : 'running',
              }}
            />
          )}
        </div>
      </Transition>
    </Portal>
  );
};

export type { SnackbarProps };
export { Snackbar };
