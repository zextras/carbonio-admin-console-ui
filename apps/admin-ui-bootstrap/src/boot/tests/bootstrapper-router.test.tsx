/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { ModalManager, SnackbarManager } from '@zextras/ui-components';
import i18next from 'i18next';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

import { BootstrapperRouter } from '../bootstrapper-router';

// The router reads the address once, when its module loads.
vi.hoisted(() => {
  globalThis.history.replaceState(null, '', '/carbonioAdmin/a');
});

// The shell stands in for an app whose page holds unsaved changes: the guard lives inside the
// route the user leaves, as the account editor does inside the domains content panel.
vi.mock('../../shell/shell-view', async () => {
  const { Link, Route, Routes } = await import('react-router');
  const { RouteLeavingGuard } = await import('@zextras/ui-components');
  return {
    ShellView: () => (
      <>
        <Link to="/b">go-b</Link>
        <Routes>
          <Route
            path="/a"
            element={
              <>
                <div>page-a</div>
                <RouteLeavingGuard when onSave={vi.fn()}>
                  <div>unsaved-changes-prompt</div>
                </RouteLeavingGuard>
              </>
            }
          />
          <Route path="/b" element={<div>page-b</div>} />
        </Routes>
      </>
    ),
  };
});

vi.mock('../app/app-loader-mounter', () => ({ AppLoaderMounter: () => null }));

vi.mock('../../tracker/provider', () => ({
  TrackerProvider: ({ children }: { children: ReactNode }) => children,
}));

// In memory, as the shell's own provider does: the default instance loads its translations over
// HTTP and suspends every useTranslation until that settles.
const i18n = i18next.createInstance({ lng: 'en', resources: {}, react: { useSuspense: false } });
void i18n.init();

describe('BootstrapperRouter', () => {
  it('keeps the user on a page with unsaved changes until they choose to leave', async () => {
    render(
      <I18nextProvider i18n={i18n}>
        <SnackbarManager>
          <ModalManager>
            <BootstrapperRouter />
          </ModalManager>
        </SnackbarManager>
      </I18nextProvider>,
    );
    await screen.findByText('page-a');

    fireEvent.click(screen.getByRole('link', { name: 'go-b' }));

    expect(await screen.findByText('unsaved-changes-prompt')).toBeTruthy();
    expect(screen.getByText('page-a')).toBeTruthy();
    expect(screen.queryByText('page-b')).toBeNull();
    expect(globalThis.location.pathname).toBe('/carbonioAdmin/a');
  });
});
