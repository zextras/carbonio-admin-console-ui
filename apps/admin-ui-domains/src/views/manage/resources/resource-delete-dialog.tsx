/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Button, Modal } from '@zextras/ui-components';
import { Trans, useTranslation } from 'react-i18next';

import { useDeleteCalResource, useDisableCalResource } from '../../../services/use-cal-resource';

type ResourceDeleteDialogProps = {
  resourceId: string;
  resourceName: string;
  isAccountClosed: boolean;
  onClose: () => void;
  onDeleted: () => void;
};

export const ResourceDeleteDialog = ({
  resourceId,
  resourceName,
  isAccountClosed,
  onClose,
  onDeleted,
}: ResourceDeleteDialogProps) => {
  const [t] = useTranslation();
  const deleteResource = useDeleteCalResource();
  const disableResource = useDisableCalResource();

  const isLoading = deleteResource.isPending || disableResource.isPending;

  function handleDelete(): void {
    deleteResource.mutate(resourceId, {
      onSuccess: () => {
        onDeleted();
      },
    });
  }

  function handleDisable(): void {
    disableResource.mutate(resourceId, {
      onSuccess: () => {
        onDeleted();
      },
    });
  }

  return (
    <Modal
      size="medium"
      title={t('label.deleting_resource_name', 'You are deleting {{name}}', {
        name: resourceName,
      })}
      open
      customFooter={
        <div className="flex justify-end gap-4">
          <Button
            label={t('label.delete_it_instead', 'Delete it instead')}
            color="error"
            type="outlined"
            onClick={handleDelete}
            disabled={isLoading}
          />
          <Button
            label={t('label.close_the_resource', 'Close the resource')}
            color="primary"
            onClick={handleDisable}
            disabled={isLoading || isAccountClosed}
          />
        </div>
      }
      showCloseIcon
      onClose={onClose}
    >
      <div className="flex flex-col items-start">
        <div className="pt-md pb-md">
          <ds-text as="p" size="extralarge" overflow="break-word">
            <Trans
              i18nKey="label.deleting_account_content_1"
              defaults="Are you sure you want to delete <bold>{{name}}</bold> ?"
              components={{ bold: <strong /> }}
              values={{ name: resourceName }}
            />
          </ds-text>
        </div>
        <div className="pb-md">
          <ds-text as="p" overflow="break-word">
            <Trans
              i18nKey="label.deleting_account_content_2"
              defaults="Deleting the account <bold>will PERMANENTLY delete</bold> all the data."
              components={{ bold: <strong /> }}
            />
          </ds-text>
        </div>
        <div className="pb-md">
          <ds-text as="p" overflow="break-word">
            <Trans
              i18nKey="label.deleting_account_content_3"
              defaults="You can <bold>Disable it to preserve</bold> the data, instead."
              components={{ bold: <strong /> }}
            />
          </ds-text>
        </div>
        <div className="flex w-full items-center justify-center pb-lg">
          <ds-icon
            icon="AlertTriangleOutline"
            size="large"
            style={{ height: '48px', width: '48px' }}
          ></ds-icon>
        </div>
      </div>
    </Modal>
  );
};
