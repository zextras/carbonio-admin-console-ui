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
const DARK_SURFACE = 'rgb(30, 33, 36)';

const created: Array<Element> = [];

function setMetaScheme(content: string): void {
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.append(meta);
  }
  meta.content = content;
}

function rootColorScheme(): string {
  return getComputedStyle(document.documentElement).colorScheme;
}

function swatch(style: Partial<CSSStyleDeclaration>): HTMLDivElement {
  const div = document.createElement('div');
  Object.assign(div.style, style);
  document.body.append(div);
  created.push(div);
  return div;
}

async function dsTextInnerColor(): Promise<string> {
  const element = document.createElement('ds-text') as DsText;
  element.setAttribute('color', 'text');
  element.textContent = 'Sample';
  document.body.append(element);
  created.push(element);
  await element.updateComplete;
  const inner = element.shadowRoot?.firstElementChild;
  if (!inner) throw new Error('ds-text rendered no inner element');
  return getComputedStyle(inner).color;
}

afterEach(() => {
  document.head.querySelector('meta[name="color-scheme"]')?.remove();
  for (const element of created.splice(0)) element.remove();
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

  it('tokens resolve to the C6 dark value under meta dark', () => {
    setMetaScheme('dark');
    const div = swatch({ background: 'var(--color-gray6-regular)' });
    expect(getComputedStyle(div).backgroundColor).toBe(DARK_SURFACE);
  });

  it('ds-text inside shadow DOM follows the scheme', async () => {
    setMetaScheme('dark');
    expect(await dsTextInnerColor()).toBe('rgb(232, 234, 237)');
    setMetaScheme('light');
    expect(await dsTextInnerColor()).toBe('rgb(51, 51, 51)');
  });

  it('on-status flips to dark ink in dark mode', () => {
    const div = swatch({ color: 'var(--color-on-status-regular)' });
    setMetaScheme('light');
    expect(getComputedStyle(div).color).toBe(WHITE);
    setMetaScheme('dark');
    expect(getComputedStyle(div).color).toBe(DARK_SURFACE);
  });

  it('primary-text uses brand-text in dark mode', () => {
    const div = swatch({ color: 'var(--color-primary-text-regular)' });
    setMetaScheme('dark');
    expect(getComputedStyle(div).color).toBe('rgb(127, 176, 245)');
    setMetaScheme('light');
    expect(getComputedStyle(div).color).toBe('rgb(43, 115, 210)');
  });
});
