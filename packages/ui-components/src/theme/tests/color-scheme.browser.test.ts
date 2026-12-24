/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import '../../web-components/ds-text';
import '../theme.css';

import { afterEach, describe, expect, it } from 'vitest';

import type { DsText } from '../../web-components/ds-text';

const WHITE = 'rgb(255, 255, 255)';
const DARK_SURFACE = 'rgb(32, 33, 35)';

const META_SELECTOR = 'meta[name="color-scheme"]';
/** Marks the nodes a test mounts, so cleanup needs no bookkeeping. */
const TEST_NODE = 'data-test-node';

function setMetaScheme(content: string): void {
  document.head.querySelector(META_SELECTOR)?.remove();
  document.head.insertAdjacentHTML('afterbegin', `<meta name="color-scheme" content="${content}">`);
}

function rootColorScheme(): string {
  return getComputedStyle(document.documentElement).colorScheme;
}

function mount(markup: string): Element {
  const element = document.createRange().createContextualFragment(markup).firstElementChild;
  if (!element) throw new Error(`no element in ${markup}`);
  document.body.append(element);
  return element;
}

function swatch(css: string): Element {
  return mount(`<div ${TEST_NODE} style="${css}"></div>`);
}

async function dsTextInnerColor(): Promise<string> {
  const element = mount(`<ds-text ${TEST_NODE} color="text">Sample</ds-text>`) as DsText;
  await element.updateComplete;
  const inner = element.shadowRoot?.firstElementChild;
  if (!inner) throw new Error('ds-text rendered no inner element');
  return getComputedStyle(inner).color;
}

afterEach(() => {
  document.head.querySelector(META_SELECTOR)?.remove();
  document.querySelectorAll(`[${TEST_NODE}]`).forEach((element) => element.remove());
});

describe('color scheme', () => {
  it('defaults to light dark', () => {
    expect(rootColorScheme()).toBe('light dark');
  });

  it('meta dark forces color-scheme dark', () => {
    setMetaScheme('dark');
    expect(rootColorScheme()).toBe('dark');
  });

  it('meta light forces color-scheme light', () => {
    setMetaScheme('light');
    expect(rootColorScheme()).toBe('light');
  });

  it('tokens resolve to the dark value under meta dark', () => {
    setMetaScheme('dark');
    const div = swatch('background: var(--color-gray6-regular)');
    expect(getComputedStyle(div).backgroundColor).toBe(DARK_SURFACE);
  });

  it('ds-text inside shadow DOM follows the scheme', async () => {
    setMetaScheme('dark');
    expect(await dsTextInnerColor()).toBe('rgb(232, 232, 232)');
    setMetaScheme('light');
    expect(await dsTextInnerColor()).toBe('rgb(51, 51, 51)');
  });

  it('on-status stays white in dark mode, like the status fills under it', () => {
    const div = swatch('color: var(--color-on-status-regular)');
    setMetaScheme('light');
    expect(getComputedStyle(div).color).toBe(WHITE);
    setMetaScheme('dark');
    expect(getComputedStyle(div).color).toBe(WHITE);
  });

  it('primary-text is lightened to text contrast in dark mode', () => {
    const div = swatch('color: var(--color-primary-text-regular)');
    setMetaScheme('dark');
    expect(getComputedStyle(div).color).toBe('rgb(80, 152, 250)');
    setMetaScheme('light');
    expect(getComputedStyle(div).color).toBe('rgb(43, 115, 210)');
  });
});
