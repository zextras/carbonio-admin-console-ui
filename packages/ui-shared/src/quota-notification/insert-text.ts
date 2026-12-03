/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Types `text` into a field in place of the range `start`-`end`, the way the user would.
 *
 * Setting the value of a field from code leaves no entry in the browser undo history, which is
 * shared by the whole page: Ctrl+Z would then undo the last edit of another field. Editing through
 * the browser keeps the insertion undoable and fires the usual `input` event, so the caller's
 * `onChange` receives the new value and the caret ends right after the text.
 *
 * Returns `false` when the browser does not handle the edit: the caller must then set the value
 * itself.
 */
export function insertTextAsTyped(
	element: HTMLInputElement | HTMLTextAreaElement,
	text: string,
	start: number,
	end: number,
): boolean {
	if (typeof document.execCommand !== 'function') {
		return false;
	}
	element.focus();
	element.setSelectionRange(start, end);
	return document.execCommand('insertText', false, text);
}
