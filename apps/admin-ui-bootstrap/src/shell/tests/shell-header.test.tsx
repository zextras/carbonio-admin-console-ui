/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@zextras/ui-shared', () => ({
  CARBONIO_LOGO_URL: 'https://example.com/carbonio',
  useColorScheme: vi.fn(),
  useLoginConfigStore: vi.fn(),
}));

vi.mock('../creation-button', () => ({
  CreationButton: () => null,
}));

import { useColorScheme, useLoginConfigStore } from '@zextras/ui-shared';

import { ShellHeader } from '../shell-header';

const LIGHT_LOGO = 'https://cdn.example.com/logo-light.svg';
const DARK_LOGO = 'https://cdn.example.com/logo-dark.svg';

function givenScheme(resolved: 'light' | 'dark'): void {
  vi.mocked(useColorScheme).mockReturnValue({
    preference: resolved,
    resolved,
    setPreference: vi.fn(),
  });
}

function givenLogos(light: string | undefined, dark: string | undefined): void {
  vi.mocked(useLoginConfigStore).mockReturnValue({
    carbonioAdminUiAppLogo: light,
    carbonioAdminUiDarkAppLogo: dark,
    carbonioLogoURL: undefined,
  } as never);
}

describe('ShellHeader logo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the dark logo when the rendered scheme is dark', () => {
    givenScheme('dark');
    givenLogos(LIGHT_LOGO, DARK_LOGO);
    render(<ShellHeader activeRoute={undefined} />);
    expect(screen.getByRole('img', { name: 'logo' }).getAttribute('src')).toBe(DARK_LOGO);
  });

  it('shows the light logo when the rendered scheme is light', () => {
    givenScheme('light');
    givenLogos(LIGHT_LOGO, DARK_LOGO);
    render(<ShellHeader activeRoute={undefined} />);
    expect(screen.getByRole('img', { name: 'logo' }).getAttribute('src')).toBe(LIGHT_LOGO);
  });

  it('falls back to the light logo in dark mode when no dark logo is set', () => {
    givenScheme('dark');
    givenLogos(LIGHT_LOGO, undefined);
    render(<ShellHeader activeRoute={undefined} />);
    expect(screen.getByRole('img', { name: 'logo' }).getAttribute('src')).toBe(LIGHT_LOGO);
  });

  it('falls back to the dark logo in light mode when no light logo is set', () => {
    givenScheme('light');
    givenLogos(undefined, DARK_LOGO);
    render(<ShellHeader activeRoute={undefined} />);
    expect(screen.getByRole('img', { name: 'logo' }).getAttribute('src')).toBe(DARK_LOGO);
  });
});
