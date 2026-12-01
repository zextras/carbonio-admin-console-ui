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

import { TIMERS } from '../constants';
import { Snackbar, type SnackbarProps } from '../feedback/snackbar/snackbar';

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
  /** Auto-hide delay for success and info snackbars; errors and warnings never auto-hide. */
  autoHideDefaultTimeout?: number;
}>;

/**
 * Provides `createSnackbar` and shows one snackbar at a time: a new one replaces the current one.
 * Behaviour follows the severity: success/info auto-hide and have no button unless they carry an
 * action; error/warning stay until dismissed and always have a Close button, after their action if
 * they carry one, so they can be dismissed without triggering it.
 * The snackbar lives in always-mounted live regions, so screen readers announce it: success/info
 * politely, error/warning assertively. The regions deliberately carry no `status`/`alert` role:
 * they are on every page and would collide with the page's own status elements (e.g. spinners).
 */
function SnackbarManager({ children, autoHideDefaultTimeout }: SnackbarManagerProps): JSX.Element {
  const { t } = useTranslation();
  const [current, setCurrent] = useState<SnackbarEntry | null>(null);
  const lastIdRef = useRef(0);

  const createSnackbar: CreateSnackbarFn = ({ label, severity = 'info', action }) => {
    lastIdRef.current += 1;
    const id = lastIdRef.current;
    const remove = (): void => {
      setCurrent((visible) => (visible?.id === id ? null : visible));
    };
    const urgent = isUrgent(severity);
    const handleAction = (): void => {
      action?.onClick();
      remove();
    };

    setCurrent({
      id,
      severity,
      element: (
        <Snackbar
          key={id}
          severity={severity}
          label={label}
          actionLabel={action?.label}
          onActionClick={handleAction}
          closeLabel={urgent ? t('label.close', 'Close') : undefined}
          onClose={remove}
          autoHideTimeout={
            urgent ? undefined : autoHideDefaultTimeout ?? TIMERS.SNACKBAR.DEFAULT_HIDE_TIMEOUT
          }
        />
      ),
    });

    return remove;
  };

  const isCurrentUrgent = current !== null && isUrgent(current.severity);

  return (
    <>
      <SnackbarManagerContext.Provider value={createSnackbar}>
        {children}
      </SnackbarManagerContext.Provider>
      {createPortal(
        <section aria-label={t('label.notifications', 'Notifications')}>
          <div aria-live="polite" aria-atomic="true">
            {isCurrentUrgent ? null : current?.element}
          </div>
          <div aria-live="assertive" aria-atomic="true">
            {isCurrentUrgent ? current.element : null}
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
