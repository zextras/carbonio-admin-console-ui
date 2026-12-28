/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, it } from 'vitest';

import { columnKey } from '../column-key';

describe('columnKey', () => {
  it('is the id of the header of the column', () => {
    expect(columnKey([{ id: 'name' }, { id: 'email' }], 1)).toBe('email');
  });

  it('falls back to the position when the column has no header', () => {
    expect(columnKey([{ id: 'name' }], 1)).toBe('column-1');
  });

  it('falls back to the position when the table has no headers', () => {
    expect(columnKey(undefined, 0)).toBe('column-0');
    expect(columnKey([], 0)).toBe('column-0');
  });
});
