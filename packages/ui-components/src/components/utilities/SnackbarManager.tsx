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
import { type JSX, type PropsWithChildren, useReducer, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { Snackbar, type SnackbarProps } from '../feedback/snackbar/Snackbar';

const SNACKBAR_ACTION = {
  PUSH: 'push',
  POP: 'pop',
  POP_AND_PREPEND: 'pop_and_prepend',
  REMOVE: 'remove',
} as const;

type SnackbarSeverity = NonNullable<SnackbarProps['severity']>;

type SnackbarEntry = {
  /** Manager-generated, unique per createSnackbar call. */
  id: number;
  severity: SnackbarSeverity;
  element: JSX.Element;
};

type SnackbarAction =
  | {
      type: typeof SNACKBAR_ACTION.PUSH;
      value: SnackbarEntry;
    }
  | { type: typeof SNACKBAR_ACTION.POP }
  | { type: typeof SNACKBAR_ACTION.POP_AND_PREPEND; value: SnackbarEntry }
  | { type: typeof SNACKBAR_ACTION.REMOVE; id: number };

function snackbarsReducer(state: Array<SnackbarEntry>, action: SnackbarAction): Array<SnackbarEntry> {
  switch (action.type) {
    case 'push': {
      return [...state, action.value];
    }
    case 'pop': {
      return state.slice(1);
    }
    case 'pop_and_prepend': {
      return [action.value, ...state.slice(1)];
    }
    case 'remove': {
      return state.filter((snackbar) => snackbar.id !== action.id);
    }
    default: {
      return state;
    }
  }
}

/** Errors and warnings interrupt the user and must stay until dismissed (WCAG 2.2.1). */
function isUrgent(severity: SnackbarSeverity): boolean {
  return severity === 'error' || severity === 'warning';
}

type SnackbarManagerProps = PropsWithChildren<{
  /** Auto-hide timeout for success and info snackbars; errors and warnings persist by default. */
  autoHideDefaultTimeout?: number;
}>;

/**
 * Provides `createSnackbar` and renders the oldest queued snackbar inside always-mounted
 * live regions, so screen readers announce it: success/info politely, error/warning assertively.
 * The live regions deliberately carry no `status`/`alert` role: they are on every page and
 * would collide with the page's own status elements (e.g. spinners).
 */
function SnackbarManager({ children, autoHideDefaultTimeout }: SnackbarManagerProps): JSX.Element {
  const { t } = useTranslation();
  const [snackbars, dispatchSnackbar] = useReducer(snackbarsReducer, []);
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
    const handleClose = (): void => {
      onClose?.();
      dispatchSnackbar({ type: SNACKBAR_ACTION.POP });
    };
    const handleActionClick = (): void => {
      if (onActionClick) {
        onActionClick();
      } else {
        onClose?.();
      }
      dispatchSnackbar({ type: SNACKBAR_ACTION.POP });
    };
    lastIdRef.current += 1;
    const id = lastIdRef.current;

    dispatchSnackbar({
      type: replace ? SNACKBAR_ACTION.POP_AND_PREPEND : SNACKBAR_ACTION.PUSH,
      value: {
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
            disableAutoHide={
              disableAutoHide ?? (isUrgent(severity) && autoHideTimeout === undefined)
            }
            {...rest}
          />
        ),
      },
    });

    return () => dispatchSnackbar({ type: SNACKBAR_ACTION.REMOVE, id });
  };

  const visible = snackbars.at(0);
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
