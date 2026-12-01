/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import '@zextras/ui-components/web-components';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModalManager, SnackbarManager } from '@zextras/ui-components';
import { useContextBridge } from '@zextras/ui-shared';
import i18next, { type i18n } from 'i18next';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { createMemoryRouter, RouterProvider, useLocation, useNavigate } from 'react-router';

let cachedAppI18n: i18n | undefined;

const getAppI18n = (): i18n => {
  // One instance per browser test file: mounting is frequent and i18next init
  // is identical every time, so reusing it keeps per-mount cost low.
  if (cachedAppI18n) {
    return cachedAppI18n;
  }
  cachedAppI18n = i18next.createInstance();
  void cachedAppI18n.init({
    lng: 'en',
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false,
    },
    resources: { en: { translation: {} } },
  });
  return cachedAppI18n;
};

export type WrapperProps = {
  children?: React.ReactNode;
  queryClient?: QueryClient;
  initialRouterEntry?: string;
  withDomainIdRoute?: boolean;
};

import { registerQueryClient } from './query-client-registry';

export const getQueryClient = (): QueryClient => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        // Not 0: data seeded with setQueryData must survive until the component subscribes,
        // which can be several timer ticks later on a busy machine. The root afterAll clears
        // every registered client (clearQueryClients), so nothing outlives the test file.
        gcTime: Infinity,
        staleTime: Infinity,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
    },
  });
  registerQueryClient(queryClient);
  return queryClient;
};

const { add: addToContextBridge } = useContextBridge.getState();

export const I18NextTestProvider = ({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element => {
  const i18nInstance = getAppI18n();

  return <I18nextProvider i18n={i18nInstance}>{children}</I18nextProvider>;
};

export const BootstrapBridgeProvider = ({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const createSnackbar = () => ({});
  const createModal = () => {};

  const history = {
    push: (to: string) => navigate(to),
    replace: (to: string) => navigate(to, { replace: true }),
    goBack: () => navigate(-1),
    go: (delta: number) => navigate(delta),
    location,
    createHref: (to: string) => to,
    listen: () => () => {},
  };

  // Initialize the context bridge immediately and synchronously
  addToContextBridge({
    functions: {
      getHistory: () => history,
      createSnackbar,
      createModal,
    },
  });

  return <>{children}</>;
};

export const Wrapper = ({
  children,
  queryClient: providedQueryClient,
  initialRouterEntry,
  withDomainIdRoute,
}: WrapperProps) => {
  const defaultQueryClient = getQueryClient();
  const queryClient = providedQueryClient ?? defaultQueryClient;

  const tree = (
    <QueryClientProvider client={queryClient}>
      <I18NextTestProvider>
        <SnackbarManager>
          <ModalManager>
            <BootstrapBridgeProvider>{children}</BootstrapBridgeProvider>
          </ModalManager>
        </SnackbarManager>
      </I18NextTestProvider>
    </QueryClientProvider>
  );

  const router = createMemoryRouter(
    [
      ...(withDomainIdRoute ? [{ path: '/:domainId/*', element: tree }] : []),
      { path: '*', element: tree },
    ],
    {
      initialEntries: [initialRouterEntry ?? '/'],
    },
  );

  return <RouterProvider router={router} />;
};
