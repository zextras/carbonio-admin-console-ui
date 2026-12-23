/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Dark palette derivation. Every dark half in theme.css is computed from the light values by
 * the rules below; there is no external palette. Pure functions only:
 * tests/theme-tokens.test.ts checks theme.css against them and
 * scripts/dark-mode/derive-dark.ts (`--write`) regenerates theme.css from them.
 *
 * Rules (colours are handled in OKLab, so "keep hue and chroma" means keep a/b):
 * - invert:  neutrals. Lightness is mirrored: light white -> DARK_SURFACE_L, light text
 *            (#333333) -> DARK_TEXT_L, linear in between. gray5/gray6 swap their sources so
 *            panels (gray6) sit above the page (gray5), as in light.
 * - same:    accent fills and the white ink on them: identical in both schemes.
 * - tint:    pale accent backgrounds. Light paints the accent over white at a share; dark
 *            paints it at the same share over the dark surface.
 * - text:    accent used as text. Same hue and chroma, lightness raised just enough to reach
 *            4.5:1 on every background it sits on.
 * - textState: hover/active/disabled of a text role keep light's lightness offset from the
 *            regular state, mirrored (darker in light becomes lighter in dark).
 * - overlay: black overlays become white overlays with the same alpha.
 * - fixed:   a chosen dark value, for the few tokens no rule renders well. Each states why.
 */

type Triple = readonly [number, number, number];
type State = 'regular' | 'hover' | 'active' | 'focus' | 'disabled';

export type LightTokens = Readonly<Record<string, string>>;

export type Rule =
  | { readonly kind: 'same' }
  | { readonly kind: 'invert'; readonly source?: string }
  | { readonly kind: 'tint'; readonly accent: string }
  | { readonly kind: 'text'; readonly on: ReadonlyArray<string> }
  | { readonly kind: 'textState'; readonly regular: string }
  | { readonly kind: 'overlay' }
  | { readonly kind: 'fixed'; readonly value: string; readonly reason: string };

/** OKLab lightness of the dark surface (light white) and of dark text (light #333333). */
const DARK_SURFACE_L = 0.22;
const DARK_TEXT_L = 0.93;
/** WCAG 1.4.3 minimum for text. */
export const TEXT_CONTRAST = 4.5;
const SEARCH_STEPS = 30;

const SURFACE = '--color-gray6-regular';
const TEXT = '--color-text-regular';
const PRIMARY = '--color-primary-regular';
const TRIAL_BOX_BG = '--trial-box-bg';

const STATES: ReadonlyArray<State> = ['regular', 'hover', 'active', 'focus', 'disabled'];

// ---------------------------------------------------------------------------------------------
// Colour maths
// ---------------------------------------------------------------------------------------------

function triple(channel: (index: 0 | 1 | 2) => number): Triple {
  return [channel(0), channel(1), channel(2)];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** sRGB channels in 0..1. */
function hexToRgb(hex: string): Triple {
  const digits = /^#([0-9a-f]{6})$/i.exec(hex)?.[1];
  if (digits === undefined) throw new Error(`Expected a #rrggbb colour, got "${hex}"`);
  return triple((index) => Number.parseInt(digits.slice(index * 2, index * 2 + 2), 16) / 255);
}

function rgbToHex(rgb: Triple): string {
  const channels = rgb.map((value) =>
    Math.round(clamp01(value) * 255)
      .toString(16)
      .padStart(2, '0'),
  );
  return `#${channels.join('')}`;
}

function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function toGamma(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

function toOklab(hex: string): Triple {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab to hex; out-of-gamut channels are clipped. */
function fromOklab([lightness, a, b]: Triple): string {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear: Triple = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return rgbToHex(triple((index) => toGamma(clamp01(linear[index]))));
}

function lightnessOf(hex: string): number {
  return toOklab(hex)[0];
}

function withLightness(hex: string, lightness: number): string {
  const [, a, b] = toOklab(hex);
  return fromOklab([lightness, a, b]);
}

/** Paints `top` at `share` opacity over `bottom`, in sRGB. */
function mix(bottom: string, top: string, share: number): string {
  const lower = hexToRgb(bottom);
  const upper = hexToRgb(top);
  return rgbToHex(triple((index) => lower[index] * (1 - share) + upper[index] * share));
}

/** WCAG 2.x relative luminance. */
function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio, 1..21, order-independent. */
export function contrastRatio(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].toSorted((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Share of `top` that, painted over `bottom`, best reproduces `painted` (least squares). */
function paintedShare(painted: string, bottom: string, top: string): number {
  const result = hexToRgb(painted);
  const lower = hexToRgb(bottom);
  const upper = hexToRgb(top);
  const terms = [0, 1, 2].map((index) => ({
    numerator: (result[index] - lower[index]) * (upper[index] - lower[index]),
    denominator: (upper[index] - lower[index]) ** 2,
  }));
  const numerator = terms.reduce((sum, term) => sum + term.numerator, 0);
  const denominator = terms.reduce((sum, term) => sum + term.denominator, 0);
  return denominator === 0 ? 0 : clamp01(numerator / denominator);
}

/** Lowest value in [low, high] that passes a monotone test (bisection). */
function lowestPassing(
  low: number,
  high: number,
  passes: (value: number) => boolean,
  steps: number,
): number {
  if (steps === 0) return high;
  const middle = (low + high) / 2;
  return passes(middle)
    ? lowestPassing(low, middle, passes, steps - 1)
    : lowestPassing(middle, high, passes, steps - 1);
}

// ---------------------------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------------------------

const SAME: Rule = { kind: 'same' };
const INVERT: Rule = { kind: 'invert' };
const OVERLAY: Rule = { kind: 'overlay' };

function fixed(value: string, reason: string): Rule {
  return { kind: 'fixed', value, reason };
}

function invertOf(source: string): Rule {
  return { kind: 'invert', source };
}

function tintOf(accent: string): Rule {
  return { kind: 'tint', accent };
}

function textOn(...on: Array<string>): Rule {
  return { kind: 'text', on };
}

function family(name: string, ruleFor: (state: State) => Rule): Array<[string, Rule]> {
  return STATES.map((state) => [`--color-${name}-${state}`, ruleFor(state)]);
}

/** Fills keep their colour; their disabled state is a tint of the fill. */
function fill(name: string): Array<[string, Rule]> {
  return family(name, (state) => (state === 'disabled' ? tintOf(`--color-${name}-regular`) : SAME));
}

const NEUTRALS = ['gray0', 'gray1', 'gray2', 'gray3', 'gray4', 'text', 'secondary', 'header'];
const FILLS = ['primary', 'warning', 'error', 'success', 'info'];
const TINTED_STATUSES = ['info', 'error'];

/** How the dark half of every scheme-dependent token is derived from the light halves. */
export const DARK_RULES: Readonly<Record<string, Rule>> = Object.fromEntries([
  ...NEUTRALS.flatMap((name) => family(name, () => INVERT)),
  ...family('gray5', (state) => invertOf(`--color-gray6-${state}`)),
  ...family('gray6', (state) => invertOf(`--color-gray5-${state}`)),
  ...FILLS.flatMap(fill),
  ['--color-primary-highlight', tintOf(PRIMARY)],
  ...family('highlight', () => tintOf(PRIMARY)),
  ...family('on-accent', () => SAME),
  ...family('on-status', () => SAME),
  ...family('primary-text', (state) =>
    state === 'regular'
      ? textOn(SURFACE, '--color-highlight-regular')
      : { kind: 'textState', regular: '--color-primary-text-regular' },
  ),
  ['--color-success-text-regular', textOn(SURFACE, '--color-success-banner')],
  ['--color-error-text-regular', textOn(SURFACE, '--color-error-banner')],
  ...TINTED_STATUSES.map((name) => [`--color-${name}-banner`, tintOf(`--color-${name}-regular`)]),
  [
    '--color-warning-banner',
    fixed(
      '#4d3a0f',
      'yellow darkens to khaki: this is the warning-fill hue at the success banner lightness and chroma',
    ),
  ],
  [
    '--color-success-banner',
    fixed(
      '#234629',
      'the light success hues are yellow-green, which turns olive when darkened: this is a true green (the hue of success-text) at banner lightness',
    ),
  ],
  ...['hover', 'active', 'focus'].map((state) => [`--color-transparent-${state}`, OVERLAY]),
  ['--tag-low-text', INVERT],
  ['--tag-low-bg', INVERT],
  // Status badges also put the tag texts on the info/warning banners.
  ['--tag-moderate-text', textOn('--tag-moderate-bg', '--color-info-banner')],
  ['--tag-moderate-bg', tintOf('--tag-moderate-text')],
  ['--tag-high-text', textOn('--tag-high-bg', '--color-warning-banner')],
  ['--tag-high-bg', tintOf('--tag-high-text')],
  ['--tag-over-bg', tintOf('--color-error-regular')],
  ['--trial-box-color', textOn(TRIAL_BOX_BG)],
  ['--trial-box-text', textOn(TRIAL_BOX_BG)],
  [TRIAL_BOX_BG, tintOf('--trial-box-color')],
  ['--breadcrumb-bar-border', INVERT],
]);

// ---------------------------------------------------------------------------------------------
// Derivation
// ---------------------------------------------------------------------------------------------

function lightValue(light: LightTokens, name: string): string {
  const value = light[name];
  if (value === undefined) throw new Error(`No light value for ${name}`);
  return value;
}

function invert(light: LightTokens, hex: string): string {
  const white = lightnessOf(lightValue(light, SURFACE));
  const text = lightnessOf(lightValue(light, TEXT));
  const position = (white - lightnessOf(hex)) / (white - text);
  return withLightness(hex, DARK_SURFACE_L + (DARK_TEXT_L - DARK_SURFACE_L) * position);
}

function tint(light: LightTokens, hex: string, accent: string): string {
  const accentHex = lightValue(light, accent);
  const share = paintedShare(hex, accentHex, lightValue(light, SURFACE));
  return mix(accentHex, deriveDark(light, SURFACE), share);
}

function text(light: LightTokens, hex: string, on: ReadonlyArray<string>): string {
  const backgrounds = on.map((name) => deriveDark(light, name));
  const readable = (candidate: string): boolean =>
    backgrounds.every((background) => contrastRatio(candidate, background) >= TEXT_CONTRAST);
  if (readable(hex)) return hex;
  const lightness = lowestPassing(
    lightnessOf(hex),
    1,
    (value) => readable(withLightness(hex, value)),
    SEARCH_STEPS,
  );
  return withLightness(hex, lightness);
}

function textState(light: LightTokens, hex: string, regular: string): string {
  const offset = lightnessOf(hex) - lightnessOf(lightValue(light, regular));
  return withLightness(hex, lightnessOf(deriveDark(light, regular)) - offset);
}

function overlay(value: string): string {
  const alpha = /^rgba\(0, 0, 0, ([\d.]+)\)$/.exec(value)?.[1];
  if (alpha === undefined) throw new Error(`Expected a black rgba() overlay, got "${value}"`);
  return `rgba(255, 255, 255, ${alpha})`;
}

function unknownRule(rule: never): never {
  throw new Error(`Unknown dark rule ${JSON.stringify(rule)}`);
}

/** Dark half of `name`, computed from the light halves of every token. */
export function deriveDark(light: LightTokens, name: string): string {
  const rule = DARK_RULES[name];
  if (rule === undefined) throw new Error(`No dark rule for ${name}`);
  const value = lightValue(light, name);
  switch (rule.kind) {
    case 'same':
      return value;
    case 'invert':
      return invert(light, rule.source === undefined ? value : lightValue(light, rule.source));
    case 'tint':
      return tint(light, value, rule.accent);
    case 'text':
      return text(light, value, rule.on);
    case 'textState':
      return textState(light, value, rule.regular);
    case 'overlay':
      return overlay(value);
    case 'fixed':
      return rule.value;
    default:
      return unknownRule(rule);
  }
}

/** theme.css value of `name`: the light value alone when both schemes share it. */
export function themeValue(light: LightTokens, name: string): string {
  const value = lightValue(light, name);
  return DARK_RULES[name]?.kind === 'same'
    ? value
    : `light-dark(${value}, ${deriveDark(light, name)})`;
}
