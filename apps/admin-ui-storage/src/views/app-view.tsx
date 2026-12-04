/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { buildSectionMenu, Container, PageHeader } from '@zextras/ui-components';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation } from 'react-router';

import { SERVERS_LIST } from '../constants';
import { StorageLayout } from './storage-layout';
import { SECTION_ROUTES } from './storage-section-routes';

export const AppView = () => {
  const [t] = useTranslation();
  const { pathname } = useLocation();
  const appBase = `/${pathname.split('/').filter(Boolean).slice(0, 2).join('/')}`;

  const topLevelRoutes = SECTION_ROUTES.filter((r) => !r.prefix);
  const serverRoutes = SECTION_ROUTES.filter((r) => r.prefix);

  const topLevelSections = buildSectionMenu(appBase, topLevelRoutes, t);

  const relativeSegments = pathname.startsWith(`${appBase}/`)
    ? pathname.substring(appBase.length + 1).split('/')
    : [];
  const segmentAfterBase = relativeSegments[0] || undefined;
  const deeperSegment = relativeSegments[1] || undefined;

  const isServerRoute = Boolean(deeperSegment) && serverRoutes.some((r) => r.id === deeperSegment);
  const isTopLevelSection = topLevelSections.some((s) => s.path === pathname);

  const serverSectionMenu =
    isServerRoute && serverRoutes.length > 1
      ? buildSectionMenu(`${appBase}/${segmentAfterBase}`, serverRoutes, t)
      : undefined;
  const topLevelSectionMenu = isTopLevelSection ? topLevelSections : undefined;
  const sectionMenu = serverSectionMenu ?? topLevelSectionMenu;

  const crumbMenus = sectionMenu ? { [pathname]: sectionMenu } : undefined;
  const nonNavigableSegments = isServerRoute && segmentAfterBase ? [segmentAfterBase] : undefined;
  const labelOverrides =
    isServerRoute && segmentAfterBase ? { [segmentAfterBase]: segmentAfterBase } : undefined;

  return (
    <Container
      mainAlignment="flex-start"
      crossAlignment="stretch"
      style={{ minHeight: 0, overflow: 'hidden' }}
    >
      <PageHeader
        crumbMenus={crumbMenus}
        labelOverrides={labelOverrides}
        nonNavigableSegments={nonNavigableSegments}
      />
      <Container
        mainAlignment="flex-start"
        crossAlignment="stretch"
        height="fill"
        style={{ minHeight: 0, flex: '1 1 auto', overflow: 'hidden' }}
      >
        <Routes>
          <Route element={<StorageLayout />}>
            <Route index element={<Navigate to={SERVERS_LIST} replace />} />
            {SECTION_ROUTES.map(({ id, prefix, Component }) => (
              <Route key={id} path={prefix ? `${prefix}/${id}` : id} element={<Component />} />
            ))}
            <Route path="*" element={null} />
          </Route>
        </Routes>
      </Container>
    </Container>
  );
};
