/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';

import { useEditRoute } from '../use-edit-route';

function renderEditRoute(initialEntries: Array<string>) {
  return renderHook(
    () => ({
      route: useEditRoute(),
      pathname: useLocation().pathname,
      navigationType: useNavigationType(),
    }),
    {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
          {children}
        </MemoryRouter>
      ),
    },
  );
}

describe('useEditRoute', () => {
  it('reports no edited account on a list path', () => {
    const { result } = renderEditRoute(['/domain-1/accounts']);

    expect(result.current.route.editingId).toBeUndefined();
  });

  it('reads the edited account id from an edit path', () => {
    const { result } = renderEditRoute(['/domain-1/accounts/edit/account-1']);

    expect(result.current.route.editingId).toBe('account-1');
  });

  it('opens the editor under the current list path', () => {
    const { result } = renderEditRoute(['/domain-1/accounts']);

    act(() => {
      result.current.route.openEditor('account-1');
    });

    expect(result.current.pathname).toBe('/domain-1/accounts/edit/account-1');
    expect(result.current.route.editingId).toBe('account-1');
  });

  it('opens the editor under a global list path', () => {
    const { result } = renderEditRoute(['/global/administrators']);

    act(() => {
      result.current.route.openEditor('account-1');
    });

    expect(result.current.pathname).toBe('/global/administrators/edit/account-1');
  });

  it('goes back in history when closing an editor opened from the list', () => {
    const { result } = renderEditRoute(['/domain-1/accounts']);
    act(() => {
      result.current.route.openEditor('account-1');
    });

    act(() => {
      result.current.route.closeEditor();
    });

    expect(result.current.pathname).toBe('/domain-1/accounts');
    expect(result.current.navigationType).toBe('POP');
  });

  it('replaces a deep-linked editor with its list when closing', () => {
    const { result } = renderEditRoute(['/domain-1/accounts/edit/account-1']);

    act(() => {
      result.current.route.closeEditor();
    });

    expect(result.current.pathname).toBe('/domain-1/accounts');
    expect(result.current.navigationType).toBe('REPLACE');
    expect(result.current.route.editingId).toBeUndefined();
  });

  it('hands the requested starting tab to the editor', () => {
    const { result } = renderEditRoute(['/domain-1/accounts']);

    act(() => {
      result.current.route.openEditor('account-1', { tab: 'administration' });
    });

    expect(result.current.route.initialTab).toBe('administration');
  });

  it('has no starting tab when the editor is deep-linked', () => {
    const { result } = renderEditRoute(['/domain-1/accounts/edit/account-1']);

    expect(result.current.route.initialTab).toBeUndefined();
  });
});
