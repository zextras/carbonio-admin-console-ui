/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<T, Exclude<keyof T, Keys>> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];

const CSS_KEYWORDS = new Set(['currentColor', 'transparent', 'inherit', 'initial', 'unset']);
const BASE_COLORS = new Set(['white', 'black']);

export function resolveThemeColor(colorName: string | undefined, state: string): string {
  if (!colorName) return '';
  const trimmed = colorName.trim();

  if (CSS_KEYWORDS.has(trimmed)) return trimmed;

  if (BASE_COLORS.has(trimmed)) {
    return `var(--color-${trimmed})`;
  }

  // Pass through any raw CSS value that isn't a design token name
  const isTokenName = /^[a-zA-Z0-9-]+$/.test(trimmed);
  if (!isTokenName) return trimmed;

  const sanitizedState = state?.trim();
  if (!sanitizedState) {
    return `var(--color-${trimmed}-regular, var(--color-${trimmed}))`;
  }

  return `var(--color-${trimmed}-${sanitizedState}, var(--color-${trimmed}-regular))`;
}

export type PaddingVarObj =
  | {
      value: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
    }
  | {
      all: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
    }
  | RequireAtLeastOne<{
      vertical: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
      horizontal: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
    }>
  | RequireAtLeastOne<{
      top: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
      right: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
      bottom: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
      left: string | 'extrasmall' | 'small' | 'medium' | 'large' | 'extralarge' | 0;
    }>;

const paddingSizeTokens = ['extrasmall', 'small', 'medium', 'large', 'extralarge'] as const;
type PaddingSizeToken = (typeof paddingSizeTokens)[number];

function isPaddingSizeToken(value: string): value is PaddingSizeToken {
  return paddingSizeTokens.includes(value as PaddingSizeToken);
}

function paddingTokenToVar(padding: string): string {
  if (isPaddingSizeToken(padding)) {
    return `var(--padding-size-${padding})`;
  }
  return padding;
}

function simpleParsePaddingVar(size: string): string {
  const explodedSizes = size.split(' ');
  explodedSizes.forEach((padding, index) => {
    explodedSizes[index] = paddingTokenToVar(padding);
  });
  return explodedSizes.join(' ');
}

export function getPaddingVar(padding: string | PaddingVarObj | 0): string | undefined {
  if (padding === 0 || padding === '0') return '0';
  if (typeof padding === 'string') {
    return simpleParsePaddingVar(padding);
  }
  if ('value' in padding && padding.value !== undefined && padding.value !== '') {
    return getPaddingVar(padding.value);
  }
  if ('all' in padding && padding.all !== undefined && padding.all !== '') {
    return getPaddingVar(padding.all);
  }

  const side = (value: string | number | undefined): string | undefined =>
    value !== undefined && value !== '' ? String(value) : undefined;
  const vertical = side('vertical' in padding ? padding.vertical : undefined);
  const horizontal = side('horizontal' in padding ? padding.horizontal : undefined);

  const sides = [
    side('top' in padding ? padding.top : undefined) ?? vertical ?? '0',
    side('right' in padding ? padding.right : undefined) ?? horizontal ?? '0',
    side('bottom' in padding ? padding.bottom : undefined) ?? vertical ?? '0',
    side('left' in padding ? padding.left : undefined) ?? horizontal ?? '0',
  ];

  return sides.map((val) => paddingTokenToVar(val)).join(' ');
}

const INHERITED_CSS_PROPERTIES = new Set([
  'color',
  'direction',
  'font-family',
  'font-size',
  'font-style',
  'font-variant',
  'font-weight',
  'letter-spacing',
  'line-height',
  'overflow-wrap',
  'text-align',
  'text-decoration',
  'text-decoration-color',
  'text-decoration-line',
  'text-decoration-style',
  'text-indent',
  'text-transform',
  'visibility',
  'white-space',
  'word-break',
  'word-spacing',
  'word-wrap',
]);

function isCoveredByShorthand(prop: string, styles: Record<string, string>): boolean {
  return Object.keys(styles).some((other) => prop.startsWith(`${other}-`));
}

// Browsers list shorthands (e.g. `white-space`, `text-decoration`) in `style.item(i)` only as
// their longhands, so inherited properties are read by name; custom properties are enumerated.
export function getInlineStyles(el: HTMLElement): Record<string, string> {
  const result: Record<string, string> = {};
  for (let i = 0; i < el.style.length; i++) {
    const prop = el.style.item(i);
    if (!prop.startsWith('--')) continue;
    const value = el.style.getPropertyValue(prop);
    if (value) result[prop] = value;
  }

  const inherited: Record<string, string> = {};
  for (const prop of INHERITED_CSS_PROPERTIES) {
    const value = el.style.getPropertyValue(prop);
    if (value) inherited[prop] = value;
  }
  for (const [prop, value] of Object.entries(inherited)) {
    if (!isCoveredByShorthand(prop, inherited)) result[prop] = value;
  }
  return result;
}
