/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useEffect } from 'react';

/**
 * Subscribes `listener` to a native DOM event on the element held by `ref`, re-subscribing when
 * the listener changes and unsubscribing on unmount.
 *
 * Syncing with the DOM is what effects are for: use this for native listeners that React props
 * cannot express (e.g. elements whose clicks are also driven by keyboard presets).
 */
export function useElementEventListener<K extends keyof HTMLElementEventMap>(
  ref: React.RefObject<HTMLElement | null>,
  type: K,
  listener: (event: HTMLElementEventMap[K]) => void,
): void {
  useEffect(() => {
    const element = ref.current;
    element?.addEventListener(type, listener);
    return () => {
      element?.removeEventListener(type, listener);
    };
  }, [ref, type, listener]);
}
