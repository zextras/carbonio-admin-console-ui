/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useIsMutating } from '@tanstack/react-query';
import { useSelector } from '@tanstack/react-store';
import { Button, RouteLeavingGuard, TabBar } from '@zextras/ui-components';
import { useIsAdvanced, useUserSettings } from '@zextras/ui-shared';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import {
  ADMINISTRATION,
  CONFIGURATION,
  DELEGATES,
  GENERAL_SECTION,
  PROFILE,
  SECURITY,
  USER_PREFERENCES,
} from '../../constants';
import { ComputedLimit } from '../../services/account-quota';
import { useDomainQuota } from '../../services/use-domain-quota';
import { STATUS } from '../manage/resources/resource-constants';
import { ResourceDeleteDialog } from '../manage/resources/resource-delete-dialog';
import { AccountFormContext } from './account-form-context';
import { useAccountFormProvider } from './account-form-provider';
import { type AccountKind, editAccountTabIds } from './account-kind';
import { EditAccountAdministrationSection } from './administration-section';
import { ADMIN_RIGHTS_MUTATION_SCOPE } from './administration-section/admin-rights-section';
import { EditAccountConfigurationSection } from './configuration-section';
import { EditAccountContactsSection } from './contacts-section';
import { EditAccountDelegatesSection } from './delegates-section/delegates-section';
import styles from './edit-account.module.css';
import { EditAccountGeneralSection } from './general-section';
import { AccountHeaderActions } from './parts/account-header-actions';
import { AccountSaveCancelActions } from './parts/account-save-cancel-actions';
import { DeleteAccountDialog } from './parts/delete-account-dialog';
import { DeleteAccountHintModal } from './parts/delete-account-hint-modal';
import {
  computedLimitToLimit,
  quotaExceedsDomainLimit,
  quotaValueFromLimit,
} from './parts/quota-utils';
import { ReusedDefaultTabBar } from './parts/reused-default-tab-bar';
import { UnsavedChangesModal } from './parts/unsaved-changes-modal';
import { EditAccountSecuritySection } from './security-section';
import { EditAccountUserPreferencesSection } from './user-pref-section';
import { getUserTypeFromAttrs } from './user-type-utils';

export type EditAccountProps = {
  account: { id: string; name: string; [key: string]: any };
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
  defaultTab?: string;
  /** Edits a calendar resource: resource tabs and fields, resource save and delete calls. */
  kind?: AccountKind;
};

export const EditAccount = ({
  account,
  onClose,
  onSaved,
  onDeleted,
  defaultTab,
  kind = 'account',
}: EditAccountProps) => {
  // A save can finish after the user has left: closing then would navigate them away again.
  // "Save and leave" sets it too, as the editor can stay mounted for a while after the URL changes.
  const hasLeftRef = useRef(false);
  useEffect(() => {
    hasLeftRef.current = false;
    return () => {
      hasLeftRef.current = true;
    };
  }, []);

  const accountForm = useAccountFormProvider({
    account,
    onSaved,
    onDomainRenamed: (): void => {
      if (!hasLeftRef.current) closeEditor();
    },
    kind,
  });
  const { t } = useTranslation();
  const { form, isSaving, resetToSaved } = accountForm;
  const isFormDirty = useSelector(form.store, (s) => !s.isDefaultValue);
  const isDirty = isFormDirty || accountForm.quotaNotification.state.isDirty;
  const isAdvanced = useIsAdvanced();
  const userSetting = useUserSettings();

  const hasName = useSelector(form.store, (s) => !!s.values.name);
  const zimbraId = useSelector(form.store, (s) => s.values.zimbraId);
  const isAccountClosed = useSelector(
    form.store,
    (s) => s.values.zimbraAccountStatus === STATUS.CLOSED,
  );

  const [change, setChange] = useState(defaultTab ?? GENERAL_SECTION);
  const [showModal, setShowModal] = useState(false);
  const [isOpenDeleteDialog, setIsOpenDeleteDialog] = useState<boolean>(false);
  const [isOpenDeleteHintModel, setIsOpenDeleteHintModel] = useState(false);
  const [isOpenResourceDeleteDialog, setIsOpenResourceDeleteDialog] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const adminRightsAddPending = useIsMutating({
    mutationKey: ['distribution-list-member-add', ADMIN_RIGHTS_MUTATION_SCOPE],
  });
  const adminRightsRemovePending = useIsMutating({
    mutationKey: ['distribution-list-member-remove', ADMIN_RIGHTS_MUTATION_SCOPE],
  });
  const isSectionLoading = adminRightsAddPending + adminRightsRemovePending > 0;

  const { domainId } = useParams();
  const { data: quotaData } = useDomainQuota(domainId);
  const domainQuotaConstraint = quotaData?.type === 'success' ? quotaData.limit : 'not-set';
  const totalComputedQuotaLimit = useSelector(
    form.store,
    (s) => s.values.totalComputedQuotaLimit as ComputedLimit | undefined,
  );
  const hasQuotaError = quotaExceedsDomainLimit(
    quotaValueFromLimit(computedLimitToLimit(totalComputedQuotaLimit)),
    domainQuotaConstraint,
  );

  const userType = getUserTypeFromAttrs(userSetting?.attrs);

  const tabLabels: Record<string, string> = {
    [GENERAL_SECTION]: t('label.general', 'GENERAL'),
    [PROFILE]: t('label.profile', 'PROFILE'),
    [CONFIGURATION]: t('label.configuration', 'CONFIGURATION'),
    [USER_PREFERENCES]: t('label.user_preferences', 'USER PREFERENCES'),
    [SECURITY]: t('label.security', 'SECURITY'),
    [ADMINISTRATION]: t('label.administration', 'ADMINISTRATION'),
    [DELEGATES]: t('label.delegates', 'DELEGATES').toLocaleUpperCase(),
  };
  const items = editAccountTabIds(kind, isAdvanced).map((id) => ({
    id,
    label: tabLabels[id],
    CustomComponent: ReusedDefaultTabBar,
  }));

  const accountUserType = (item: any): string => {
    if (item.zimbraIsAdminAccount === 'TRUE') return 'Admin';
    if (item.zimbraIsDelegatedAdminAccount === 'TRUE') return 'DelegatedAdmin';
    if (item.zimbraIsExternalVirtualAccount === 'TRUE') return 'External';
    if (item.zimbraIsSystemAccount === 'TRUE') return 'System';
    return 'Normal';
  };

  const onSave = (): void => {
    void form.handleSubmit();
  };

  const onSaveAndLeave = (): void => {
    hasLeftRef.current = true;
    onSave();
  };

  const onDeleteAccount = (): void => {
    if (kind === 'resource') {
      setIsOpenResourceDeleteDialog(true);
    } else if (userType === 'DelegatedAdmin' || userType === 'System') {
      if (accountUserType(account) === 'System') {
        setIsOpenDeleteHintModel(true);
      } else {
        setIsOpenDeleteDialog(true);
      }
    } else if (userType === 'Normal') {
      setIsOpenDeleteHintModel(true);
    } else {
      setIsOpenDeleteDialog(true);
    }
  };

  // The route-leaving guard blocks on the state of the last render: commit that the editor is
  // closing first, so the guard lets the editor's own close through.
  function closeEditor(): void {
    flushSync(() => setIsClosing(true));
    onClose();
  }

  const handleClose = (): void => {
    if (isDirty) {
      setShowModal(true);
    } else {
      onClose();
    }
  };

  return (
    <AccountFormContext.Provider value={accountForm}>
      {(!hasName || isSaving || isSectionLoading) && <ds-spinner></ds-spinner>}
      <section className={styles.root} aria-label={account.name}>
        <div className={styles.header}>
          <div className={styles.backWrapper}>
            <Button
              aria-label={t('label.back', 'BACK')}
              size="large"
              icon="ArrowBackOutline"
              type="ghost"
              color="text"
              onClick={handleClose}
            />
          </div>
          <div className={styles.title}>
            <ds-text size="medium" overflow="ellipsis" weight="bold" as="h1">
              {`${account?.name}`}
            </ds-text>
          </div>
          {isDirty && (
            <AccountSaveCancelActions
              hasQuotaError={hasQuotaError}
              onSave={onSave}
              onCancel={resetToSaved}
            />
          )}
          {!isDirty && (
            <AccountHeaderActions
              accountId={account.id}
              zimbraId={zimbraId}
              onDelete={onDeleteAccount}
            />
          )}
        </div>
        <div className={styles.tabBarSection}>
          <TabBar
            items={items}
            selected={change}
            onChange={(ev: unknown, selectedId: string): void => {
              setChange(selectedId);
            }}
            width="100%"
            background="gray6"
          />
          <ds-divider></ds-divider>
        </div>
        <div className={styles.sectionsPanel}>
          {change === GENERAL_SECTION && (
            <EditAccountGeneralSection
              onNavigateToAdministration={(): void => setChange(ADMINISTRATION)}
            />
          )}
          {change === PROFILE && <EditAccountContactsSection />}
          {change === CONFIGURATION && <EditAccountConfigurationSection />}
          {change === USER_PREFERENCES && <EditAccountUserPreferencesSection />}
          {change === SECURITY && <EditAccountSecuritySection />}
          {change === DELEGATES && <EditAccountDelegatesSection />}
          {change === ADMINISTRATION && <EditAccountAdministrationSection />}
        </div>
      </section>
      <RouteLeavingGuard when={isDirty && !isClosing} onSave={onSaveAndLeave} />
      <UnsavedChangesModal
        open={showModal}
        onDiscard={(): void => {
          setShowModal(false);
          resetToSaved();
          closeEditor();
        }}
        onSave={(): void => {
          setShowModal(false);
          onSave();
        }}
        onClose={(): void => {
          setShowModal(false);
        }}
      />
      {isOpenDeleteDialog && (
        <DeleteAccountDialog
          account={account}
          zimbraId={zimbraId}
          onDeleted={(): void => {
            onDeleted();
            onClose();
          }}
          onClose={(): void => {
            setIsOpenDeleteDialog(false);
          }}
        />
      )}
      {isOpenResourceDeleteDialog && (
        <ResourceDeleteDialog
          resourceId={account.id}
          resourceName={account.name}
          isAccountClosed={isAccountClosed}
          onDeleted={(): void => {
            onDeleted();
            onClose();
          }}
          onClose={(): void => {
            setIsOpenResourceDeleteDialog(false);
          }}
        />
      )}
      {isOpenDeleteHintModel && (
        <DeleteAccountHintModal
          account={account}
          onClose={(): void => {
            setIsOpenDeleteHintModel(false);
          }}
        />
      )}
    </AccountFormContext.Provider>
  );
};
