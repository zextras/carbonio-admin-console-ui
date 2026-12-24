/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

type RowKeyboardProps = Pick<
  React.ComponentPropsWithoutRef<'tr'>,
  'tabIndex' | 'onKeyDown' | 'aria-current'
>;

/**
 * Runs `handler` (the row's click handler) when Enter or Space is pressed on the row itself.
 * Keys pressed on a control inside the row (e.g. its checkbox) are left to that control.
 * Space is prevented so it doesn't also scroll the page.
 */
export function activateOnEnterOrSpace(
  handler: React.ReactEventHandler,
): React.KeyboardEventHandler<HTMLTableRowElement> {
  return (event) => {
    if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      handler(event);
    }
  };
}

/**
 * Makes a clickable row reachable with Tab and operable from the keyboard, and marks it as the
 * current one when selected. Rows that aren't clickable get nothing.
 */
export function clickableRowProps(
  clickable: boolean,
  selected: boolean,
  onClick: React.ReactEventHandler,
): RowKeyboardProps {
  return clickable
    ? {
        tabIndex: 0,
        onKeyDown: activateOnEnterOrSpace(onClick),
        'aria-current': selected ? 'true' : undefined,
      }
    : {};
}
