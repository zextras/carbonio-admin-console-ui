/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Container } from '@zextras/ui-components';
import { useAppList, useAppRoutes, useAppStore } from '@zextras/ui-shared';
import { find, map } from 'lodash-es';
import { Navigate, Route, Routes, useLocation } from 'react-router';

import styles from './app-view-container.module.css';

function FirstAppRedirect() {
  const apps = useAppList();
  const routes = useAppRoutes();
  const location = useLocation();
  const mainRoute = find(routes, (r) => apps[0]?.name === r.app)?.path;
  return mainRoute && location?.pathname === '/' ? <Navigate to={`/${mainRoute}`} replace /> : null;
}

export function AppViewContainer() {
  const appViews = useAppStore((s) => s.views.appView);
  const routes = [
    ...map(appViews, (view) => (
      <Route key={view.id} path={`/${view.path}/*`} element={<view.component />} />
    )),
  ];

  return (
    <main className={styles.main}>
      <Container mainAlignment="flex-start">
        <Routes>{routes}</Routes>
        <FirstAppRedirect />
      </Container>
    </main>
  );
}
