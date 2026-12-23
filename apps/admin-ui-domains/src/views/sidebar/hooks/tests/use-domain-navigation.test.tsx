/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@zextras/ui-shared', () => ({
  replaceHistory: vi.fn(),
}));

import { replaceHistory } from '@zextras/ui-shared';

import { useDomainNavigation, type UseDomainNavigationReturn } from '../use-domain-navigation';

const replaceHistoryMock = replaceHistory as ReturnType<typeof vi.fn>;

function renderHookAtRoute(path: string): UseDomainNavigationReturn {
  const { result } = renderHook(() => useDomainNavigation(), {
    wrapper: ({ children }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>,
  });
  return result.current;
}

describe('useDomainNavigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should extract domainId and operation from a domain route', () => {
    const result = renderHookAtRoute('/manage/domains/domain-1/general_settings');

    expect(result.isDomainSelect).toBe(true);
    expect(result.selectedDomainId).toBe('domain-1');
    expect(result.domainView).toBe('general_settings');
  });

  it('should redirect when at the base domains route', () => {
    renderHookAtRoute('/manage/domains');

    expect(replaceHistoryMock).toHaveBeenCalledWith('/global/domains');
  });

  it('should not select a domain when the operation segment is missing', () => {
    const result = renderHookAtRoute('/manage/domains/domain-1');

    expect(result.isDomainSelect).toBe(false);
    expect(result.selectedDomainId).toBe('');
    expect(result.domainView).toBe('global/domains');
  });

  it('should detect global route and produce global view', () => {
    const result = renderHookAtRoute('/manage/domains/global/settings');

    expect(result.isGlobalRoute).toBe(true);
    expect(result.isDomainSelect).toBe(false);
    expect(result.domainView).toBe('global/settings');
  });

  it('should keep the domain and section selected while an account is edited', () => {
    const result = renderHookAtRoute('/manage/domains/domain-1/accounts/edit/account-1');

    expect(result.isDomainSelect).toBe(true);
    expect(result.selectedDomainId).toBe('domain-1');
    expect(result.domainView).toBe('accounts');
  });

  it('should keep the global section selected while an administrator is edited', () => {
    const result = renderHookAtRoute('/manage/domains/global/administrators/edit/account-1');

    expect(result.isGlobalRoute).toBe(true);
    expect(result.domainView).toBe('global/administrators');
  });
});
