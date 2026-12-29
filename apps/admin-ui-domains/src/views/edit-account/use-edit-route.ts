/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useLocation, useNavigate } from 'react-router';

import { EDIT_ROUTE } from '../../constants';

export type EditRouteParts = {
  /** The list path, without the `edit/<accountId>` suffix. */
  sectionPath: string;
  /** The account id following the `edit` segment, when the account editor is open. */
  accountId: string | undefined;
};

export function splitEditRoute(pathname: string): EditRouteParts {
  const segments = pathname.split('/');
  const editIndex = segments.indexOf(EDIT_ROUTE);
  return editIndex === -1
    ? { sectionPath: pathname, accountId: undefined }
    : {
        sectionPath: segments.slice(0, editIndex).join('/'),
        accountId: segments[editIndex + 1] || undefined,
      };
}

type EditRouteState = {
  /** Set when the editor was opened from its list, so closing can go back in history. */
  fromList: true;
  tab?: string;
};

function isEditRouteState(state: unknown): state is EditRouteState {
  return typeof state === 'object' && state !== null && 'fromList' in state;
}

type OpenEditorOptions = {
  /** The tab the editor starts on. */
  tab?: string;
};

export type EditRoute = {
  editingId: string | undefined;
  initialTab: string | undefined;
  openEditor: (accountId: string, options?: OpenEditorOptions) => void;
  closeEditor: () => void;
};

/** Opens and closes the account editor through the `<list>/edit/<accountId>` URL. */
export function useEditRoute(): EditRoute {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const { sectionPath, accountId } = splitEditRoute(pathname);
  const editState = isEditRouteState(state) ? state : undefined;

  return {
    editingId: accountId,
    initialTab: accountId ? editState?.tab : undefined,
    openEditor: (id, options) => {
      const nextState: EditRouteState = { fromList: true, tab: options?.tab };
      void navigate(`${sectionPath}/${EDIT_ROUTE}/${id}`, { state: nextState });
    },
    closeEditor: () => {
      if (editState) {
        void navigate(-1);
      } else {
        void navigate(sectionPath, { replace: true });
      }
    },
  };
}
