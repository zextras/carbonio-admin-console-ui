/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useQuery } from '@tanstack/react-query';
import { Button } from '@zextras/ui-components';
import { useCurrentUserRights, useIsAdvanced } from '@zextras/ui-shared';
import { find } from 'lodash-es';
import { useTranslation } from 'react-i18next';

import { ACCOUNT, ADMIN_LOGIN_AS } from '../../../constants';
import { getUserLoginAs, getUserLoginAsQueryKey } from '../../../services/get-user-login-as';
import { useDelegateAuth } from '../../../services/use-delegate-auth';
import { getLoginAs, loginAsQueryKey } from '../../../services/use-login-as';

type AccountHeaderActionsProps = {
  accountId: string;
  zimbraId: string | undefined;
  onDelete: () => void;
};

function hasAdminLoginAsRight(
  rights: NonNullable<ReturnType<typeof useCurrentUserRights>['data']>,
): boolean {
  const rightsConfig = find(rights, { type: ACCOUNT }) ?? {
    all: [],
    inDomains: [],
    type: ACCOUNT,
  };
  return (
    !!rightsConfig?.all?.[0]?.right?.find((right) => right?.n === ADMIN_LOGIN_AS) ||
    !!rightsConfig?.inDomains?.[0]?.rights?.[0]?.right?.find(
      (right) => right?.n === ADMIN_LOGIN_AS,
    )
  );
}

export const AccountHeaderActions = ({
  accountId,
  zimbraId,
  onDelete,
}: AccountHeaderActionsProps) => {
  const { t } = useTranslation();
  const { data: rights = [] } = useCurrentUserRights();
  const isAdvanced = useIsAdvanced();
  const delegateAuthMutation = useDelegateAuth();

  const hasLoginAsRight = hasAdminLoginAsRight(rights);
  const { data: hasAdvancedLoginAsRight = false } = useQuery({
    queryKey: getUserLoginAsQueryKey,
    queryFn: getUserLoginAs,
    enabled: isAdvanced && hasLoginAsRight,
    retry: 1,
    refetchOnMount: 'always',
  });
  const { data: isLoginAsEnabledForAccount = true } = useQuery({
    queryKey: loginAsQueryKey(accountId),
    queryFn: () => getLoginAs(accountId),
    enabled: isAdvanced && hasLoginAsRight,
    retry: 1,
    refetchOnMount: 'always',
  });
  const allowLoginAs =
    hasLoginAsRight &&
    (!isAdvanced || hasAdvancedLoginAsRight) &&
    (!isAdvanced || isLoginAsEnabledForAccount);

  const onLoginAsUser = (): void => {
    delegateAuthMutation.mutate(accountId, {
      onSuccess: (authToken) => {
        window.open(
          `https://${globalThis.location.hostname}/service/preauth?authtoken=${authToken}&isredirect=1&adminPreAuth=1&redirectURL=/carbonio/`,
          'blank',
        );
      },
    });
  };

  return (
    <>
      <div className="pr-md">
        <Button
          size="medium"
          type="outlined"
          color="error"
          onClick={onDelete}
          icon="Trash2Outline"
          disabled={!zimbraId || zimbraId !== accountId}
          label={t('label.delete', 'delete')}
        />
      </div>
      {allowLoginAs && (
        <div className="pr-md">
          <Button
            size="medium"
            type="outlined"
            color="primary"
            onClick={onLoginAsUser}
            icon="MailModOutline"
            disabled={delegateAuthMutation.isPending}
            label={t('label.login_as_user', 'LOGIN AS USER')}
          />
        </div>
      )}
    </>
  );
};
