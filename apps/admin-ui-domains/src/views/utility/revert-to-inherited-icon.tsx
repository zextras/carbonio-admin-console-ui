/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Tooltip } from '@zextras/ui-components';

import styles from './revert-to-inherited-icon.module.css';

type RevertToInheritedIconProps = {
  label: string;
  /** Replaces the label in the tooltip; the button keeps the label as its name. */
  tooltip?: React.ReactNode;
  onClick: () => void;
};

export const RevertToInheritedIcon = ({ label, tooltip, onClick }: RevertToInheritedIconProps) => (
  <Tooltip
    label={
      tooltip ?? (
        <div className="pt-sm">
          <ds-text as="strong" weight="bold">
            {label}
          </ds-text>
        </div>
      )
    }
  >
    <button
      type="button"
      aria-label={label}
      className={styles.revertButton}
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()}
    >
      <ds-icon size="large" icon="RefreshOutline" aria-hidden="true"></ds-icon>
    </button>
  </Tooltip>
);
