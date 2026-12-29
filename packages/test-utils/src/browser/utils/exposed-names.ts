/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { cdp } from 'vitest/browser';

type AXNode = {
  readonly ignored: boolean;
  readonly role?: { readonly value?: string };
  readonly name?: { readonly value?: string };
};

type FrameTree = {
  readonly frame: { readonly id: string; readonly url: string };
  readonly childFrames?: ReadonlyArray<FrameTree>;
};

type AccessibilitySession = {
  send(method: 'Page.getFrameTree'): Promise<{ readonly frameTree: FrameTree }>;
  send(
    method: 'Accessibility.getFullAXTree',
    params: { readonly frameId: string },
  ): Promise<{ readonly nodes: ReadonlyArray<AXNode> }>;
};

function flattenFrames(tree: FrameTree): ReadonlyArray<FrameTree['frame']> {
  return [tree.frame, ...(tree.childFrames ?? []).flatMap(flattenFrames)];
}

/**
 * Names Chromium itself exposes to assistive technologies for every element with `role` in the
 * test's page. Only needed when `getByRole` can't tell: it takes the blank text of a table cell
 * referenced by `aria-labelledby` as the name, while browsers go on to `aria-label`.
 */
export async function getExposedNames(role: string): Promise<ReadonlyArray<string>> {
  const session = cdp() as unknown as AccessibilitySession;
  const { frameTree } = await session.send('Page.getFrameTree');
  // Test files run in sibling iframes: read only this one.
  const ownUrl = globalThis.location.href.split('#')[0];
  const ownFrame = flattenFrames(frameTree).find((frame) => frame.url === ownUrl);
  if (!ownFrame) {
    throw new Error('getExposedNames: the frame of this test was not found');
  }
  const { nodes } = await session.send('Accessibility.getFullAXTree', { frameId: ownFrame.id });
  return nodes
    .filter((node) => !node.ignored && node.role?.value === role)
    .map((node) => node.name?.value ?? '');
}
