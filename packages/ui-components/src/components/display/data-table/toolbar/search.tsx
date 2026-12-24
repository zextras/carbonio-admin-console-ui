/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import '../../../../web-components/ds-icon';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../data-table.module.css';

type DataTableSearchProps = {
  /** Search value owned by the composing view. */
  value: string;
  /** Pushed on every keystroke; the view decides debounce/refetch. */
  onSearchChange: (value: string) => void;
  placeholder?: string;
  /** Accessible name; defaults to the i18n `data_table.search` string. */
  label?: string;
};

/**
 * The toolbar search input. Typing only re-renders this part: the input is
 * backed by LOCAL state and each keystroke is pushed to `onSearchChange`,
 * so the view stays free to echo the value back, debounce it or ignore it.
 * An external `value` change is adopted only when it differs from the last
 * value emitted locally (a stale echo would otherwise clobber the caret);
 * the last-seen prop and last-emitted value are tracked in state so the
 * sync happens during render (documented derived-state pattern, no effects).
 *
 * Caveat: a view that never echoes `onSearchChange` back into `value`
 * cannot force the input to a new value programmatically — adoption only
 * triggers on a `value` prop change. Remounting with a `key` is the escape
 * hatch for such views.
 */
export const DataTableSearch = ({
  value,
  onSearchChange,
  placeholder,
  label,
}: DataTableSearchProps) => {
  const { t } = useTranslation();
  const [localValue, setLocalValue] = useState(value);
  const [sync, setSync] = useState({ prop: value, emitted: value });

  if (value !== sync.prop) {
    if (value === sync.emitted) {
      setSync({ ...sync, prop: value });
    } else {
      setSync({ prop: value, emitted: value });
      setLocalValue(value);
    }
  }

  const resolvedLabel = label ?? t('data_table.search', 'Search');
  const resolvedPlaceholder = placeholder ?? t('data_table.search_placeholder', 'Search…');
  const clearLabel = t('data_table.clear_search', 'Clear search');

  function emit(next: string): void {
    setLocalValue(next);
    setSync((current) => ({ ...current, emitted: next }));
    onSearchChange(next);
  }

  // The clear button sits outside the <label>: inside it, its name would join the input's
  // accessible name ("Search Clear search") whenever the field holds text.
  return (
    <div className={styles.searchField}>
      <label className={styles.searchLabel}>
        <span className={styles.visuallyHidden}>{resolvedLabel}</span>
        <span className={styles.searchIcon} aria-hidden="true">
          <ds-icon icon="Search" size="small"></ds-icon>
        </span>
        <input
          type="search"
          className={styles.searchInput}
          value={localValue}
          placeholder={resolvedPlaceholder}
          onChange={(event) => {
            emit(event.target.value);
          }}
        />
      </label>
      {localValue.length > 0 && (
        <button
          type="button"
          className={styles.searchClear}
          aria-label={clearLabel}
          onClick={() => {
            emit('');
          }}
        >
          <ds-icon icon="CloseOutline" size="small" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
