/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/** Pure colour helpers shared by the dark-mode palette scripts. Inputs are `#RRGGBB` strings. */

type Rgb = readonly [number, number, number];

export const WHITE = '#FFFFFF';
export const BLACK = '#000000';

export function hexToRgb(hex: string): Rgb {
  const value = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`Expected a #RRGGBB colour, got "${hex}"`);
  }
  return [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16)) as unknown as Rgb;
}

export function rgbToHex(rgb: Rgb): string {
  const channels = rgb.map((v) =>
    Math.round(Math.min(255, Math.max(0, v)))
      .toString(16)
      .padStart(2, '0'),
  );
  return `#${channels.join('')}`.toUpperCase();
}

/**
 * Mixes `base` towards `other` in sRGB. `share` is the weight of `other` (0..1).
 * Equivalent to painting `other` at `share` opacity over `base`, which is how
 * C6 defines its hover/press overlays (`rgba(255, 255, 255, 0.08)` etc.).
 */
export function mix(base: string, other: string, share: number): string {
  const a = hexToRgb(base);
  const b = hexToRgb(other);
  return rgbToHex([0, 1, 2].map((i) => a[i] * (1 - share) + b[i] * share) as unknown as Rgb);
}

function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio, 1..21, order-independent. */
export function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (x, y) => y - x,
  );
  return (lighter + 0.05) / (darker + 0.05);
}
