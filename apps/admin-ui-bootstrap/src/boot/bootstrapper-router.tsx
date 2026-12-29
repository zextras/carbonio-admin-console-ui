/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { ModalManagerContext, useSnackbar } from '@zextras/ui-components';
import { BASENAME, useBridge } from '@zextras/ui-shared';
import { useContext } from 'react';
import { createBrowserRouter, useLocation, useNavigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { ShellView } from '../shell/shell-view';
import { TrackerProvider } from '../tracker/provider';
import { AppLoaderMounter } from './app/app-loader-mounter';

const ContextBridge = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const createSnackbar = useSnackbar();

  const { createModal } = useContext(ModalManagerContext) ?? {};

  const history = {
    push: (to: string) => navigate(to),
    replace: (to: string) => navigate(to, { replace: true }),
    goBack: () => navigate(-1),
    go: (delta: number) => navigate(delta),
    location,
    createHref: (to: string) => to,
    listen: () => () => {},
  };

  useBridge({
    functions: {
      getHistory: () => history,
      createSnackbar,
      createModal: createModal ?? (() => {}),
    },
  });
  return null;
};

const ShellRoot = () => (
  <TrackerProvider>
    <ContextBridge />
    <AppLoaderMounter />
    <ShellView />
  </TrackerProvider>
);

// A data router, so that pages can block leaving them with unsaved changes (useBlocker) before the
// navigation unmounts them. The apps keep declaring their routes with nested <Routes> under the
// catch-all route.
const router = createBrowserRouter([{ path: '*', element: <ShellRoot /> }], {
  basename: BASENAME,
});

export const BootstrapperRouter = () => <RouterProvider router={router} />;
