/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * C6 palette as delivered by the design team (2026-12-17). The light set comes from C6;
 * the dark set is marked by design as "derived, not in C6 web yet".
 * Only opaque colours are listed; the hover/press overlays are applied in c6-derive-states.ts.
 */

export type C6Role =
  | 'surface'
  | 'canvas'
  | 'subtle'
  | 'bgDisabled'
  | 'text'
  | 'text2'
  | 'textDisabled'
  | 'borderSubtle'
  | 'border'
  | 'borderStrong'
  | 'borderFocus'
  | 'brand'
  | 'brandHover'
  | 'brandPressed'
  | 'brandText'
  | 'brandSubtle'
  | 'brandSubtleHover'
  | 'onEmphasis'
  | 'okText'
  | 'errorText'
  | 'errorBg'
  | 'error'
  | 'warningBg'
  | 'warning'
  | 'successBg'
  | 'success'
  | 'infoBg'
  | 'info';

export type C6Palette = Readonly<Record<C6Role, string>>;

export const C6_LIGHT: C6Palette = {
  surface: '#FFFFFF',
  canvas: '#F8FAFC',
  subtle: '#F1F3F5',
  bgDisabled: '#F1F3F5',
  text: '#2D3135',
  text2: '#666D73',
  textDisabled: '#ACB2B8',
  borderSubtle: '#E1E3E5',
  border: '#858C93',
  borderStrong: '#4E5359',
  borderFocus: '#145EB9',
  brand: '#286ECB',
  brandHover: '#145EB9',
  brandPressed: '#004A9D',
  brandText: '#145EB9',
  brandSubtle: '#DDEBFE',
  brandSubtleHover: '#C5DDFE',
  onEmphasis: '#FFFFFF',
  okText: '#167F42',
  errorText: '#B32F2C',
  errorBg: '#FFF3F1',
  error: '#C5413B',
  warningBg: '#FEF5E2',
  warning: '#8D6A06',
  successBg: '#EBFBEE',
  success: '#167F42',
  infoBg: '#EDF7FF',
  info: '#0E76AA',
};

export const C6_DARK: C6Palette = {
  surface: '#1E2124',
  canvas: '#16181A',
  subtle: '#2A2E32',
  bgDisabled: '#2A2E32',
  text: '#E8EAED',
  text2: '#A9B0B7',
  textDisabled: '#6E757C',
  borderSubtle: '#33383D',
  border: '#6B737B',
  borderStrong: '#A9B0B7',
  borderFocus: '#7FB0F5',
  brand: '#286ECB',
  brandHover: '#1F63BE',
  brandPressed: '#1A55A6',
  brandText: '#7FB0F5',
  brandSubtle: '#1D3352',
  brandSubtleHover: '#24406A',
  onEmphasis: '#FFFFFF',
  okText: '#6FD08F',
  errorText: '#FF6B63',
  errorBg: '#3A1F1E',
  error: '#FF6B63',
  warningBg: '#3A2E12',
  warning: '#F2C14E',
  successBg: '#16301F',
  success: '#6FD08F',
  infoBg: '#11293A',
  info: '#6CC2F0',
};

/** C6 overlay alphas: `--c6-hover` / `--c6-press` (black in light, white in dark). */
export const C6_HOVER_ALPHA = 0.08;
export const C6_PRESS_ALPHA = 0.12;
