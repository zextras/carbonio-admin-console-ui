/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Dropdown, type DropdownItem, type IconName } from '@zextras/ui-components';
import { type ColorSchemePreference, useColorScheme } from '@zextras/ui-shared';
import clsx from 'clsx';
import { noop } from 'lodash-es';
import { useTranslation } from 'react-i18next';

import styles from './bar.module.css';

type TranslatedText = { readonly key: string; readonly fallback: string };

type ColorSchemeOption = {
  readonly value: ColorSchemePreference;
  readonly icon: IconName;
  readonly label: TranslatedText;
  readonly description?: TranslatedText;
};

const COLOR_SCHEME_OPTIONS: ReadonlyArray<ColorSchemeOption> = [
  {
    value: 'system',
    icon: 'MonitorOutline',
    label: { key: 'label.color_scheme_system', fallback: 'System' },
    description: {
      key: 'label.color_scheme_system_description',
      fallback: 'Follows your device setting',
    },
  },
  {
    value: 'light',
    icon: 'SunOutline',
    label: { key: 'label.color_scheme_light', fallback: 'Light' },
  },
  {
    value: 'dark',
    icon: 'MoonOutline',
    label: { key: 'label.color_scheme_dark', fallback: 'Dark' },
  },
];

/** Header control showing the colour-scheme preference, with a menu to change it. */
export const ColorSchemeMenu = () => {
  const [t] = useTranslation();
  const { preference, setPreference } = useColorScheme();
  const current =
    COLOR_SCHEME_OPTIONS.find(({ value }) => value === preference) ?? COLOR_SCHEME_OPTIONS[0];
  const currentLabel = t(current.label.key, current.label.fallback);
  const items: Array<DropdownItem> = COLOR_SCHEME_OPTIONS.map(
    ({ value, icon, label, description }) => ({
      id: `color-scheme-${value}`,
      icon,
      label: t(label.key, label.fallback),
      ...(description ? { description: t(description.key, description.fallback) } : {}),
      selected: preference === value,
      onClick: (): void => {
        setPreference(value);
      },
    }),
  );

  return (
    <Dropdown items={items} placement="bottom-end" selectionIndicator="checkmark">
      <button
        type="button"
        className={clsx(styles.trigger, styles.filledTrigger)}
        onClick={noop}
        aria-label={t('label.color_scheme_menu', 'Color scheme: {{scheme}}', {
          scheme: currentLabel,
        })}
      >
        <ds-icon icon="ContrastOutline" color="currentColor" size="large" aria-hidden="true" />
        <ds-text as="span" color="currentColor">
          {currentLabel}
        </ds-text>
        <ds-icon icon="ChevronDownOutline" color="currentColor" size="medium" aria-hidden="true" />
      </button>
    </Dropdown>
  );
};
