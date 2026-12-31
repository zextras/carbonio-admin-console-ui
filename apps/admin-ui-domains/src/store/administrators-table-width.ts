/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DataTableWidth } from '@zextras/ui-components';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type AdministratorsTableWidthState = {
  width: DataTableWidth;
  setWidth: (width: DataTableWidth) => void;
};

/**
 * The Global Administrators table width choice (Customize > Width), kept in local storage so
 * the table reopens the same way after a page change or a reload. The domains layout reads it
 * to lift its width cap on the administrators list page.
 */
export const useAdministratorsTableWidthStore = create<AdministratorsTableWidthState>()(
  persist(
    (set) => ({
      width: 'standard',
      setWidth: (width) => {
        set({ width });
      },
    }),
    {
      name: 'carbonio.domains.administrators-table-width',
      partialize: (state) => ({ width: state.width }),
    },
  ),
);
