/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useEffect } from 'react';

import { isEditableTarget } from '../models/event-target';

function isUndoKey(event: KeyboardEvent): boolean {
  return (event.key === 'z' || event.key === 'Z') && (event.metaKey || event.ctrlKey);
}

/**
 * Cmd/Ctrl+Z runs `onUndo` from anywhere in the document while one is offered, except from
 * editable targets (inputs, textareas, contenteditable hosts) and while `isSuppressed` returns
 * true (e.g. a modal is open).
 */
export function useUndoShortcut(
  onUndo: (() => void) | undefined,
  isSuppressed: () => boolean,
): void {
  useEffect(() => {
    if (!onUndo) {
      return undefined;
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (!isUndoKey(event) || isEditableTarget(event.target) || isSuppressed()) {
        return;
      }
      event.preventDefault();
      onUndo?.();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onUndo, isSuppressed]);
}
