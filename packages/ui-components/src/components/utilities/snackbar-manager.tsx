/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  type CloseSnackbarFn,
  type CreateSnackbarFn,
  type CreateSnackbarFnArgs,
  SnackbarManagerContext,
} from '@zextras/ui-shared';
import { type JSX, type PropsWithChildren, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { Snackbar, type SnackbarProps } from '../feedback/snackbar/Snackbar';

type SnackbarSeverity = NonNullable<SnackbarProps['severity']>;

type SnackbarEntry = {
  id: number;
  severity: SnackbarSeverity;
  element: JSX.Element;
};

/** Errors and warnings interrupt the user and must stay until dismissed (WCAG 2.2.1). */
function isUrgent(severity: SnackbarSeverity): boolean {
  return severity === 'error' || severity === 'warning';
}

type SnackbarManagerProps = PropsWithChildren<{
  autoHideDefaultTimeout?: number;
}>;

function SnackbarManager({ children, autoHideDefaultTimeout }: SnackbarManagerProps): JSX.Element {
  const { t } = useTranslation();
  const [queue, setQueue] = useState<Array<SnackbarEntry>>([]);
  const lastIdRef = useRef(0);

  const createSnackbar: CreateSnackbarFn = ({
    label,
    severity = 'info',
    onActionClick,
    onClose,
    autoHideTimeout,
    disableAutoHide,
    replace,
    ...rest
  }) => {
    lastIdRef.current += 1;
    const id = lastIdRef.current;
    const remove = (): void => {
      setQueue((current) => current.filter((snackbar) => snackbar.id !== id));
    };
    const handleClose = (): void => {
      onClose?.();
      remove();
    };
    const handleActionClick = (): void => {
      if (onActionClick) {
        onActionClick();
      } else {
        onClose?.();
      }
      remove();
    };
    const entry: SnackbarEntry = {
      id,
      severity,
      element: (
        <Snackbar
          key={id}
          open
          disablePortal
          severity={severity}
          label={label}
          onActionClick={handleActionClick}
          onClose={handleClose}
          autoHideTimeout={autoHideTimeout ?? autoHideDefaultTimeout}
          disableAutoHide={disableAutoHide ?? (isUrgent(severity) && autoHideTimeout === undefined)}
          {...rest}
        />
      ),
    };

    setQueue((current) => (replace ? [entry, ...current.slice(1)] : [...current, entry]));

    return remove;
  };

  const visible = queue.at(0);
  const isVisibleUrgent = visible !== undefined && isUrgent(visible.severity);

  return (
    <>
      <SnackbarManagerContext.Provider value={createSnackbar}>
        {children}
      </SnackbarManagerContext.Provider>
      {createPortal(
        <section aria-label={t('label.notifications', 'Notifications')}>
          <div aria-live="polite" aria-atomic="true">
            {isVisibleUrgent ? null : visible?.element}
          </div>
          <div aria-live="assertive" aria-atomic="true">
            {isVisibleUrgent ? visible.element : null}
          </div>
        </section>,
        globalThis.document.body,
      )}
    </>
  );
}
export {
  type CloseSnackbarFn,
  type CreateSnackbarFn,
  type CreateSnackbarFnArgs,
  SnackbarManager,
  SnackbarManagerContext,
  type SnackbarManagerProps,
};
