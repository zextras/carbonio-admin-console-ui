/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  COLOR_SCHEME_STORAGE_KEY,
  colorSchemeMetaContent,
  DEFAULT_COLOR_SCHEME_PREFERENCE,
} from '@zextras/ui-shared';
import { afterEach, describe, expect, it } from 'vitest';

import indexHtml from '../../index.html?raw';

/**
 * The pre-paint script in index.html cannot import from ui-shared (it must run before any
 * module loads), so these tests run the real inline script and check it agrees with
 * color-scheme.ts on the storage key, the default and the meta mapping.
 */

type InlineScript = { attributes: string; source: string };

function inlineScripts(html: string): Array<InlineScript> {
  return [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .map((match) => ({ attributes: match[1] ?? '', source: match[2] }))
    .filter((script) => !/\ssrc=/.test(script.attributes));
}

function colorSchemeScript(): InlineScript {
  const script = inlineScripts(indexHtml).find(({ source }) =>
    source.includes(COLOR_SCHEME_STORAGE_KEY),
  );
  if (!script) throw new Error('index.html has no inline color-scheme script');
  return script;
}

function metaContentAfterScript(): string | null | undefined {
  document.head.insertAdjacentHTML('beforeend', '<meta name="color-scheme" content="light dark">');
  runInPage(colorSchemeScript().source);
  return document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content');
}

/**
 * Inline scripts run in jsdom's inner window context, whose localStorage is not the mock the
 * jsdom setup installs on globalThis; seed and break storage from inside that context.
 */
function runInPage(source: string): void {
  const script = document.createElement('script');
  script.textContent = source;
  document.head.append(script);
  script.remove();
}

function storeInPage(value: string): void {
  runInPage(
    `localStorage.setItem(${JSON.stringify(COLOR_SCHEME_STORAGE_KEY)}, ${JSON.stringify(value)});`,
  );
}

const DEFAULT_META_CONTENT = colorSchemeMetaContent(DEFAULT_COLOR_SCHEME_PREFERENCE);

afterEach(() => {
  runInPage(
    'Storage.prototype.getItem = window.__realGetItem ?? Storage.prototype.getItem; localStorage.clear();',
  );
  document.head.querySelector('meta[name="color-scheme"]')?.remove();
});

describe('index.html color-scheme bootstrap', () => {
  it('declares both schemes in a color-scheme meta', () => {
    expect(indexHtml).toContain('<meta name="color-scheme" content="light dark"');
  });

  it('runs as a classic blocking script placed right after the meta', () => {
    const { attributes } = colorSchemeScript();
    expect(attributes).not.toMatch(/type=["']module["']|\bdefer\b|\basync\b/);
    const metaIndex = indexHtml.indexOf('<meta name="color-scheme"');
    const scriptIndex = indexHtml.indexOf(colorSchemeScript().source);
    expect(metaIndex).toBeGreaterThan(-1);
    expect(scriptIndex).toBeGreaterThan(metaIndex);
    expect(indexHtml.slice(metaIndex, scriptIndex)).not.toMatch(/<link|<style/);
  });

  it('applies the default preference when nothing is stored', () => {
    expect(metaContentAfterScript()).toBe(DEFAULT_META_CONTENT);
  });

  it.each([
    { stored: 'dark', expected: 'dark' },
    { stored: 'light', expected: 'light' },
    { stored: 'system', expected: 'light dark' },
  ])('maps stored $stored to meta $expected', ({ stored, expected }) => {
    storeInPage(stored);
    expect(metaContentAfterScript()).toBe(expected);
  });

  it('falls back to the default for an unknown stored value', () => {
    storeInPage('purple');
    expect(metaContentAfterScript()).toBe(DEFAULT_META_CONTENT);
  });

  it('applies the default when storage throws', () => {
    storeInPage('dark');
    runInPage(
      'window.__realGetItem = Storage.prototype.getItem; Storage.prototype.getItem = () => { throw new Error("blocked"); };',
    );
    expect(metaContentAfterScript()).toBe(DEFAULT_META_CONTENT);
  });
});
