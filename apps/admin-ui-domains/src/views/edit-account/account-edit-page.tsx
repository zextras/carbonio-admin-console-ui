/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSnackbar } from '@zextras/ui-components';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useAccountDetail } from '../../services/use-account-detail';
import type { AccountKind } from './account-kind';
import { EditAccount } from './edit-account';

export type AccountEditPageProps = {
  /** The id from the `<list>/edit/<accountId>` URL; the account itself is loaded here. */
  accountId: string;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
  initialTab?: string;
  kind?: AccountKind;
};

export const AccountEditPage = ({
  accountId,
  onClose,
  onSaved,
  onDeleted,
  initialTab,
  kind,
}: AccountEditPageProps) => {
  const { t } = useTranslation();
  const createSnackbar = useSnackbar();
  const { data: detail, isError, isSuccess } = useAccountDetail(accountId);
  // A failed reload keeps the loaded account: only leave when there is no account to show.
  const isNotFound = (isError || isSuccess) && !detail?.zimbraId;

  const leaveMissingAccount = useEffectEvent(() => {
    createSnackbar({
      severity: 'error',
      label: t('account.not_found', 'The account could not be found.'),
    });
    onClose();
  });

  useEffect(() => {
    if (isNotFound) leaveMissingAccount();
  }, [isNotFound]);

  if (isNotFound) return null;
  if (!detail) return <ds-spinner></ds-spinner>;

  return (
    <EditAccount
      account={{ ...detail, id: accountId, name: detail.name }}
      onClose={onClose}
      onSaved={onSaved}
      onDeleted={onDeleted}
      defaultTab={initialTab}
      kind={kind}
    />
  );
};
