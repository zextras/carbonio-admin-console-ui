/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { LabeledValue } from '@zextras/ui-components';
import { useTranslation } from 'react-i18next';

/**
 * The folders a delegate that reads mail gets: always all of them, so this is
 * read-only information, not a choice.
 */
export const SharedFolders = () => {
  const [t] = useTranslation();
  return (
    <LabeledValue
      label={t('account_details.shared_folders', 'Shared folders')}
      value={t(
        'account_details.all_folders',
        'All Folders ( it includes also folders that will be created later on)',
      )}
    />
  );
};
