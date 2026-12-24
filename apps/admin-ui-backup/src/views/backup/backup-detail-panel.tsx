/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { Container, Padding, Row } from '@zextras/ui-components';
import { useGlobalSettings } from '@zextras/ui-shared';
import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, Route, Routes } from 'react-router';

import { SERVERS_LIST } from '../../constants';
import { SECTION_ROUTES } from './backup-section-routes';

// Gates the sections, not the routes: the index redirect must not wait for the global config, or
// a server picked while it loads is overwritten by the late redirect to the servers list.
const GlobalConfigGate = () => {
  const { data: globalConfig, isLoading } = useGlobalSettings();
  const [t] = useTranslation();

  if (isLoading) {
    return <Container />;
  }
  if (Object.keys(globalConfig ?? {}).length === 0) {
    return (
      <Row background="info" width="100%" padding="small" mainAlignment="space-between">
        <Row mainAlignment="flex-start">
          <ds-icon icon="CloseCircleOutline" size="large" color="on-status"></ds-icon>
          <Padding left="large">
            <ds-text as="h2" color="on-status">
              {t(
                'label.you_have_no_sufficient_administrationr_rights_to_see_this_section',
                'You have no sufficient administration rights to see this section',
              )}
            </ds-text>
          </Padding>
        </Row>
      </Row>
    );
  }
  return <Outlet />;
};

export const BackupDetailPanel = () => (
  <Container
    orientation="column"
    crossAlignment="center"
    mainAlignment="flex-start"
    style={{ overflowY: 'hidden' }}
    background="gray6"
  >
    <Routes>
      <Route index element={<Navigate to={SERVERS_LIST} replace />} />
      <Route element={<GlobalConfigGate />}>
        {SECTION_ROUTES.map(({ id, prefix, Component }) => (
          <Route
            key={prefix ? `${prefix}/${id}` : id}
            path={prefix ? `${prefix}/${id}` : id}
            element={<Component />}
          />
        ))}
      </Route>
    </Routes>
  </Container>
);
