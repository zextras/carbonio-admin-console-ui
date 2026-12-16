/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { Container } from '@zextras/ui-components';
import { Outlet } from 'react-router';

import { StorageSidebar } from './sidebar/storage-sidebar';

export const StorageLayout = () => {
  return (
    <Container
      orientation="horizontal"
      mainAlignment="flex-start"
      crossAlignment="stretch"
      style={{ minHeight: 0, overflow: 'hidden' }}
    >
      <Container style={{ maxWidth: '265px' }}>
        <StorageSidebar />
      </Container>
      <Container
        mainAlignment="flex-start"
        crossAlignment="stretch"
        style={{
          maxWidth: '100%',
          minWidth: 0,
          minHeight: 0,
          flex: '1 1 auto',
          overflow: 'hidden',
        }}
      >
        <Container
          orientation="column"
          crossAlignment="stretch"
          mainAlignment="flex-start"
          style={{
            transition: 'width 300ms',
            overflow: 'hidden',
            minWidth: 0,
            minHeight: 0,
            width: '100%',
            height: '100%',
          }}
          background="gray6"
        >
          <Outlet />
        </Container>
      </Container>
    </Container>
  );
};
