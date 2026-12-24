/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/// <reference types="vite/client" />

import THEME_CSS from '../theme.css?raw';

/**
 * Raw-colour guard for dark mode: colours must come from theme tokens (theme.css), which carry
 * both a light and a dark value. A raw hex/rgb literal renders the same in both schemes.
 * Token sources (EXEMPT_FILES) are the only place raw colours may live.
 */

/** Token sources and pre-theme shell styles that legitimately hold raw colours. */
const EXEMPT_FILES = new Set([
  'packages/ui-components/src/theme/theme.css',
  'packages/ui-components/src/theme/dark-palette.ts',
  'packages/ui-components/src/web-components/theme-figma.css',
  'apps/admin-ui-bootstrap/src/splash.css',
  'apps/admin-ui-bootstrap/src/index.css',
  'packages/ui-shared/src/index.css',
  // Token-name mappings: they name --color-white/black without painting anything.
  'packages/ui-components/src/theme/tailwind-theme.css',
  'packages/ui-components/src/theme/theme.ts',
  // Colours that never reach the console UI: OTP email HTML (mail clients have no theme
  // tokens), the devtools console banner, and a hex shown as placeholder text.
  'apps/admin-ui-domains/src/views/manage/accounts/create-account/email-content.ts',
  'apps/admin-ui-bootstrap/src/apps/app-registry.ts',
  'apps/admin-ui-domains/src/constants.ts',
]);

/** The CSS named colours (CSS Color 4), minus `transparent` and `currentColor`. */
const CSS_NAMED_COLORS = [
  'aliceblue',
  'antiquewhite',
  'aqua',
  'aquamarine',
  'azure',
  'beige',
  'bisque',
  'black',
  'blanchedalmond',
  'blue',
  'blueviolet',
  'brown',
  'burlywood',
  'cadetblue',
  'chartreuse',
  'chocolate',
  'coral',
  'cornflowerblue',
  'cornsilk',
  'crimson',
  'cyan',
  'darkblue',
  'darkcyan',
  'darkgoldenrod',
  'darkgray',
  'darkgreen',
  'darkgrey',
  'darkkhaki',
  'darkmagenta',
  'darkolivegreen',
  'darkorange',
  'darkorchid',
  'darkred',
  'darksalmon',
  'darkseagreen',
  'darkslateblue',
  'darkslategray',
  'darkslategrey',
  'darkturquoise',
  'darkviolet',
  'deeppink',
  'deepskyblue',
  'dimgray',
  'dimgrey',
  'dodgerblue',
  'firebrick',
  'floralwhite',
  'forestgreen',
  'fuchsia',
  'gainsboro',
  'ghostwhite',
  'gold',
  'goldenrod',
  'gray',
  'green',
  'greenyellow',
  'grey',
  'honeydew',
  'hotpink',
  'indianred',
  'indigo',
  'ivory',
  'khaki',
  'lavender',
  'lavenderblush',
  'lawngreen',
  'lemonchiffon',
  'lightblue',
  'lightcoral',
  'lightcyan',
  'lightgoldenrodyellow',
  'lightgray',
  'lightgreen',
  'lightgrey',
  'lightpink',
  'lightsalmon',
  'lightseagreen',
  'lightskyblue',
  'lightslategray',
  'lightslategrey',
  'lightsteelblue',
  'lightyellow',
  'lime',
  'limegreen',
  'linen',
  'magenta',
  'maroon',
  'mediumaquamarine',
  'mediumblue',
  'mediumorchid',
  'mediumpurple',
  'mediumseagreen',
  'mediumslateblue',
  'mediumspringgreen',
  'mediumturquoise',
  'mediumvioletred',
  'midnightblue',
  'mintcream',
  'mistyrose',
  'moccasin',
  'navajowhite',
  'navy',
  'oldlace',
  'olive',
  'olivedrab',
  'orange',
  'orangered',
  'orchid',
  'palegoldenrod',
  'palegreen',
  'paleturquoise',
  'palevioletred',
  'papayawhip',
  'peachpuff',
  'peru',
  'pink',
  'plum',
  'powderblue',
  'purple',
  'rebeccapurple',
  'red',
  'rosybrown',
  'royalblue',
  'saddlebrown',
  'salmon',
  'sandybrown',
  'seagreen',
  'seashell',
  'sienna',
  'silver',
  'skyblue',
  'slateblue',
  'slategray',
  'slategrey',
  'snow',
  'springgreen',
  'steelblue',
  'tan',
  'teal',
  'thistle',
  'tomato',
  'turquoise',
  'violet',
  'wheat',
  'white',
  'whitesmoke',
  'yellow',
  'yellowgreen',
];
const NAMED = `(?:${CSS_NAMED_COLORS.join('|')})`;

/** Any hex literal, quoted or embedded in a longer string (not a URL fragment or entity). */
const RAW_HEX = /(?<![\w&/])#[0-9a-f]{3,8}(?![\w-])/i;
/** A colour function fed literal channels, or a relative colour built from a non-token origin. */
const RAW_COLOR_FUNCTION =
  /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*(?:[-+.\d]|from\s+(?!var\())|\bcolor\(\s*(?:from\s+(?!var\()|(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz|xyz-d50|xyz-d65)\b)/i;
/** A named colour as a component colour prop / style value: `color="red"`, `background: 'red'`. */
const NAMED_COLOR_PROP = new RegExp(
  String.raw`(?:color|background|bg|fill|stroke|border|outline|shadow)\w*(?:=\{?|:\s*\{?)\s*['"\x60]${NAMED}['"\x60]`,
  'i',
);
/** A named colour as a bare CSS value: `color: red;`, `1px solid red`, `color-mix(…, red 20%…)`. */
const NAMED_COLOR_VALUE = new RegExp(
  String.raw`(?:^|[\s:(,])${NAMED}(?:\s*(?:[;!,)]|$)|\s+\d+(?:\.\d+)?%)`,
  'i',
);
/** `var(--color-white|black)`: single-valued tokens, except mixed into a translucent shadow. */
const FIXED_COLOR_TOKEN = /var\(--color-(?:white|black)\)/;
const SHADOW_MIX = /color-mix\(in srgb, var\(--color-black\) \d+(?:\.\d+)?%, transparent\)/g;
/** SVG clip-path geometry: the fill is a mask, never painted. */
const CLIP_RECT = /<rect\b[^>]*\bfill="(?:white|black)"/;

function lineHasFixedColor(line: string): boolean {
  const withoutShadows = line.replaceAll(SHADOW_MIX, '');
  if (RAW_HEX.test(line) || RAW_COLOR_FUNCTION.test(line)) return true;
  if (FIXED_COLOR_TOKEN.test(withoutShadows)) return true;
  return (NAMED_COLOR_PROP.test(line) || NAMED_COLOR_VALUE.test(line)) && !CLIP_RECT.test(line);
}

/**
 * Every app/package source file as text, keyed by repo-relative path. Tests and type
 * declarations are excluded here; the glob is resolved at build time by Vite, so no Node APIs
 * are needed.
 */
const SOURCES = import.meta.glob<string>(
  [
    '../../../../../apps/*/src/**/*.{css,ts,tsx,js,jsx}',
    '../../../../*/src/**/*.{css,ts,tsx,js,jsx}',
    '!**/tests/**',
    '!**/mocks/**',
    '!**/api-mocks/**',
    '!**/*.test.{ts,tsx}',
    '!**/*.d.ts',
    '!../../../../e2e/**',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** This test file's directory, repo-relative: glob keys are relative to it. */
const TEST_DIR: ReadonlyArray<string> = ['packages', 'ui-components', 'src', 'theme', 'tests'];

function toRepoPath(globKey: string): string {
  return globKey
    .split('/')
    .filter((part) => part !== '.')
    .reduce(
      (segments, part) => (part === '..' ? segments.slice(0, -1) : [...segments, part]),
      TEST_DIR,
    )
    .join('/');
}

/** Comment-only lines (licence headers, JSDoc, CSS comments) carry no styling. */
const COMMENT_LINE = /^\s*(?:\/\/|\/\*|\*)/;

type SourceLine = { readonly line: string; readonly at: string };

function sourceLines(files: ReadonlyArray<string> = []): Array<SourceLine> {
  return Object.entries(SOURCES)
    .map(([key, source]) => ({ file: toRepoPath(key), source }))
    .filter(({ file }) => !files.includes(file))
    .flatMap(({ file, source }) =>
      source
        .split('\n')
        .map((line, index) => ({ line, at: `${file}:${index + 1}` }))
        .filter(({ line }) => !COMMENT_LINE.test(line)),
    );
}

function rawColorHits(): Array<string> {
  return sourceLines([...EXEMPT_FILES])
    .filter(({ line }) => lineHasFixedColor(line))
    .map(({ line, at }) => `${at}: ${line.trim()}`)
    .toSorted();
}

/**
 * Theme colour names a `color`/`background`-style prop may take: every `--color-<name>` in
 * theme.css (state suffixes dropped), plus the CSS keywords `resolveThemeColor` passes through.
 */
const THEME_COLOR_NAMES = new Set([
  ...[
    ...THEME_CSS.matchAll(
      /^\s*--color-([a-z0-9-]+?)(?:-(?:regular|hover|active|focus|disabled))?:/gm,
    ),
  ].map(([, name]) => name),
  'currentColor',
  'transparent',
  'inherit',
  'initial',
  'unset',
]);
/** A theme-colour JSX prop given a token-shaped literal: `color="gray1"`, `background={'info'}`. */
const THEME_COLOR_PROP =
  /\b(?:color|background|backgroundColor|iconColor|textColor|borderColor)=\{?\s*['"]([A-Za-z0-9-]+)['"]/g;

function unknownThemeColorHits(): Array<string> {
  return sourceLines()
    .flatMap(({ line, at }) =>
      [...line.matchAll(THEME_COLOR_PROP)]
        .map(([, name]) => name)
        .filter((name) => !THEME_COLOR_NAMES.has(name))
        .map((name) => `${at}: "${name}"`),
    )
    .toSorted();
}

describe('raw colour guard', () => {
  it.each([
    ["background: 'red',", true],
    ['border: 1px solid tomato;', true],
    ['color: rebeccapurple;', true],
    ['color-mix(in srgb, red 20%, transparent)', true],
    ['<ds-text color="grey">', true],
    ['color: #fff;', true],
    ['box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);', true],
    ['color: hsl(0 100% 50%);', true],
    ['color: oklch(0.6 0.1 250);', true],
    ['color: rgb(from red r g b);', true],
    ['color: color(display-p3 1 0 0);', true],
    ['color: var(--color-error-regular);', false],
    ['background: var(--color-gray1-regular);', false],
    ['color: oklch(from var(--color-primary-regular) l c h);', false],
    ['color-mix(in srgb, var(--color-black) 12%, transparent)', false],
    ['<rect width="20" height="20" fill="white" />', false],
    ['color: currentColor;', false],
    ["const label = t('label.tan_color', 'Status');", false],
  ])('flags %s: %s', (line, expected) => {
    expect(lineHasFixedColor(line)).toBe(expected);
  });

  it('no raw or scheme-fixed colours outside the token sources', () => {
    expect(rawColorHits()).toEqual([]);
  });

  it('every theme-colour prop names a colour defined in theme.css', () => {
    expect(unknownThemeColorHits()).toEqual([]);
  });
});
