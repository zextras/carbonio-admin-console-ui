/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useTranslation } from 'react-i18next';

import { RevertToInheritedIcon } from '../../utility/revert-to-inherited-icon';

type EditAccountQuotaRevertIconProps = {
  inheritedValue: string | number | undefined;
  onClick: () => void;
};

export const EditAccountQuotaRevertIcon = ({
  inheritedValue,
  onClick,
}: EditAccountQuotaRevertIconProps) => {
  const [t] = useTranslation();
  const field = t('label.total_quota_limit_gb', 'Total quota(GB)');
  const action = t('label.click_to_revert', 'Click to revert to the inherited value');

  return (
    <RevertToInheritedIcon
      label={`${field}: ${action}`}
      tooltip={
        <>
          <ds-text weight="bold" as="span">
            {t('account_details.inherited_value_was', 'The inherited value was: {{value}}', {
              value: inheritedValue || '',
            })}
          </ds-text>
          <div className="pt-sm">
            <ds-text weight="bold" as="span">
              {t('account_details.click_to_revert', 'Click to revert.')}
            </ds-text>
          </div>
        </>
      }
      onClick={onClick}
    />
  );
};
