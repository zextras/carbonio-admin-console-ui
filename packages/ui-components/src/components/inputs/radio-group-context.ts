/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { createContext } from 'react';

export type RadioGroupContextValue = {
  readonly name: string;
  readonly value: string | undefined;
  readonly disabled: boolean;
  readonly onChange: (value: string) => void;
};

/** Provided by RadioGroup; a Radio rendered outside a group behaves as a plain native radio. */
export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);
