/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQueryClient } from '@tanstack/react-query';
import type { PaginationState, SortingState } from '@tanstack/react-table';
import {
  Button,
  DataTableCustomize,
  DataTableLiveRegion,
  DataTablePagination,
  DataTableRoot,
  type DataTableRowAction,
  DataTableSearch,
  DataTableTable,
  DataTableTableFooter,
  DataTableToolbar,
  ModalOverlay,
  useSnackbar,
} from '@zextras/ui-components';
import { resolveTableStatus } from '@zextras/ui-shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { DeleteS3ConnectorRequest, S3ConnectorRow } from '../../../types';
import { ZIMBRA_ADMIN_URN } from '../../constants';
import { deleteS3Connector } from '../../services/s3-connector-service';
import { s3ConnectorVolumeQueryKeys } from '../../services/s3-connector-volume-query-keys';
import { useListS3Connectors } from '../../services/use-list-s3-connectors';
import { DeleteS3ConnectorModal as ConnectorDeleteModal } from './delete-s3-connector-modal';
import { EditS3ConnectorDetailPanel } from './edit-s3-connector-details-panel';
import { NewS3Connector } from './new-s3-connector';
import { buildS3ConnectorListColumns } from './s3-connector-list-columns';
import {
  SavedConnectorTestOverlay,
  useSavedConnectorTest,
} from './s3-connector-list-connection-test';
import styles from './s3-connector-list-panel.module.css';
import {
  clampPageIndex,
  filterS3Connectors,
  LABEL_SORT,
  normalizeS3Sorting,
  pageS3Connectors,
  sortS3Connectors,
  toS3ConnectorRow,
} from './s3-connector-list-utils';
import { isS3ConnectorUnused } from './utils/s3-connector-usage';

const PAGE_SIZE = 10;

function messageOrFallback(message: string | undefined, fallback: string): string {
  if (!message) {
    return fallback;
  }
  return message;
}

function isConnectorRow(row: unknown): row is S3ConnectorRow {
  return (
    typeof row === 'object' &&
    row !== null &&
    'uuid' in row &&
    'label' in row &&
    'bucketName' in row
  );
}

export const S3ConnectorListPanel = () => {
  const [t] = useTranslation();
  const s3DetailsTitle = t('storages.s3Connectors.detailsTitle', 'S3 details');
  const createSnackbar = useSnackbar();
  const queryClient = useQueryClient();
  const { data: connectors = [], isPending, isError, refetch } = useListS3Connectors();
  const [connectorDeleteName, setConnectorDeleteName] = useState<S3ConnectorRow | undefined>();
  const [selectedUuid, setSelectedUuid] = useState<string | undefined>();
  const [toggleWizardSection, setToggleWizardSection] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchConnector, setSearchConnector] = useState('');
  const [showEditDetailView, setShowEditDetailView] = useState(false);
  const [sorting, setSorting] = useState<SortingState>(LABEL_SORT);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });
  const connectionTest = useSavedConnectorTest();

  const connectorList = connectors.map(toS3ConnectorRow);
  const filteredConnectors = filterS3Connectors(connectorList, searchConnector);
  const sortedConnectors = sortS3Connectors(filteredConnectors, sorting);
  const clampedPagination = clampPageIndex(pagination, filteredConnectors.length);
  const pagedConnectors = pageS3Connectors(sortedConnectors, clampedPagination);
  const tableStatus = resolveTableStatus(isPending, isError, filteredConnectors.length);
  const showPagination = filteredConnectors.length > PAGE_SIZE;
  const connectionData = selectedUuid
    ? connectorList.find((connector) => connector.uuid === selectedUuid)
    : undefined;

  const closeHandler = (): void => {
    setOpen(false);
  };

  const deleteHandler = async (): Promise<void> => {
    setOpen(false);
    const objectToSendDeleteConnector: DeleteS3ConnectorRequest = {
      _jsns: ZIMBRA_ADMIN_URN,
      module: 'ZxPowerstore',
      action: 'deleteS3Connector',
      uuid: connectorDeleteName?.uuid ?? '',
      iAmSure: true,
    };

    try {
      const response = await deleteS3Connector(objectToSendDeleteConnector);
      if (response.ok) {
        void queryClient.invalidateQueries({ queryKey: s3ConnectorVolumeQueryKeys.s3Connectors() });
        createSnackbar({
          severity: 'success',
          label: t('label.delete_bucket_sucess', 'The {{name}} has been removed', {
            name: connectorDeleteName?.bucketName,
          }),
        });
        setShowEditDetailView(false);
      } else {
        const errorMessage =
          typeof response?.error === 'string' ? response.error : response?.error?.message;

        createSnackbar({
          severity: 'error',
          label: messageOrFallback(
            errorMessage,
            t('label.delete_bucket_fail', 'The {{name}} has not been removed', {
              name: connectorDeleteName?.bucketName,
            }),
          ),
        });
      }
    } catch (err) {
      createSnackbar({
        severity: 'error',
        label: messageOrFallback(
          err instanceof Error ? err.message : undefined,
          t('label.delete_bucket_fail', 'The {{name}} has not been removed', {
            name: connectorDeleteName?.bucketName,
          }),
        ),
      });
    }
  };

  function openDetails(connector: S3ConnectorRow): void {
    setSelectedUuid(connector.uuid);
    setShowEditDetailView(true);
  }

  function handleSearchChange(next: string): void {
    setSearchConnector(next);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }

  function handlePaginationChange(
    updater: PaginationState | ((prev: PaginationState) => PaginationState),
  ): void {
    setPagination((prev) => {
      const current = clampPageIndex(prev, filteredConnectors.length);
      const next = typeof updater === 'function' ? updater(current) : updater;
      return clampPageIndex(next, filteredConnectors.length);
    });
  }

  function handleSortingChange(
    updater: SortingState | ((prev: SortingState) => SortingState),
  ): void {
    setSorting((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return normalizeS3Sorting(next);
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }

  function handleRowAction(actionId: string, row: S3ConnectorRow): void {
    if (actionId === 'view') {
      openDetails(row);
      return;
    }
    if (actionId === 'test') {
      void connectionTest.start(row);
      return;
    }
    if (actionId === 'delete' && isS3ConnectorUnused(row)) {
      setConnectorDeleteName(row);
      setOpen(true);
    }
  }

  const columns = buildS3ConnectorListColumns(t);
  const rowActions: Array<DataTableRowAction> = [
    { id: 'view', label: t('storages.s3Connectors.viewDetails', 'View details') },
    { id: 'test', label: t('storages.s3Connectors.testConnection', 'Test connection') },
    {
      id: 'delete',
      label: t('storages.s3Connectors.deleteConnectorMenu', 'Delete connector'),
      danger: true,
      isDisabled: (row) => !(isConnectorRow(row) && isS3ConnectorUnused(row)),
      disabledTooltip: t(
        'storages.s3Connectors.deleteConnectorInUseTooltip',
        'S3 connector is in use and cannot be deleted',
      ),
    },
  ];

  return (
    <>
      {toggleWizardSection && (
        <ModalOverlay
          open={toggleWizardSection}
          label={t('storages.connectNewS3', 'Connect a new S3')}
        >
          <NewS3Connector
            setToggleWizardSection={setToggleWizardSection}
            setDetailsConnector={setShowEditDetailView}
            setConnectionData={(): void => setSelectedUuid(undefined)}
          />
        </ModalOverlay>
      )}
      {showEditDetailView && connectionData && (
        <ModalOverlay open={showEditDetailView} label={s3DetailsTitle}>
          <EditS3ConnectorDetailPanel
            setConnectorDeleteName={setConnectorDeleteName}
            setOpen={setOpen}
            setShowEditDetailView={setShowEditDetailView}
            title={s3DetailsTitle}
            connectorDetail={connectionData}
            getConnectorListType={(): void => {
              void queryClient.invalidateQueries({
                queryKey: s3ConnectorVolumeQueryKeys.s3Connectors(),
              });
            }}
          />
        </ModalOverlay>
      )}
      {open && connectorDeleteName && (
        <ConnectorDeleteModal
          open={open}
          closeHandler={closeHandler}
          saveHandler={deleteHandler}
          connectorName={connectorDeleteName.label}
        />
      )}
      {connectionTest.run && (
        <SavedConnectorTestOverlay
          run={connectionTest.run}
          onProgressComplete={connectionTest.completeProgress}
          onClose={connectionTest.close}
        />
      )}
      <div className={styles.panel}>
        <div className={styles.title}>
          <ds-text as="h2" weight="bold">
            {t('storages.s3Connectors.title', 'S3 connectors')}
          </ds-text>
        </div>
        <ds-divider></ds-divider>
        <div className={styles.content}>
          <div className={styles.tableHost}>
            <DataTableRoot
              data={pagedConnectors}
              columns={columns}
              getRowId={(row) => row.uuid}
              primaryColumnId="label"
              getRowLabel={(connector) => connector.label}
              manualSorting
              manualPagination
              manualFiltering
              rowCount={filteredConnectors.length}
              persistenceKey="admin.storage.s3-connectors"
              state={{ sorting, pagination: clampedPagination }}
              onSortingChange={handleSortingChange}
              onPaginationChange={handlePaginationChange}
              rowActions={rowActions}
              onRowAction={({ action, row }) => {
                handleRowAction(action.id, row);
              }}
            >
              <DataTableLiveRegion />
              <DataTableToolbar>
                <DataTableSearch
                  value={searchConnector}
                  onSearchChange={handleSearchChange}
                  placeholder={t(
                    'storages.s3Connectors.search',
                    'Search for a connector or bucket',
                  )}
                  label={t('storages.s3Connectors.search', 'Search for a connector or bucket')}
                />
                <DataTableCustomize />
                <div className={styles.createAction}>
                  <Button
                    label={t('storages.createNewS3', 'CREATE A NEW S3')}
                    icon="PlusOutline"
                    color="primary"
                    iconPlacement="left"
                    onClick={(): void => {
                      setToggleWizardSection(!toggleWizardSection);
                    }}
                  />
                </div>
              </DataTableToolbar>
              <DataTableTable
                aria-label={t('storages.s3Connectors.title', 'S3 connectors')}
                status={tableStatus}
                onRetry={() => {
                  void refetch();
                }}
                onRowClick={openDetails}
                emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
                emptyDescription={t(
                  'storages.s3Connectors.emptyDescription',
                  'Create a connector with the CREATE A NEW S3 button.',
                )}
                errorTitle={t('label.something_went_wrong', 'Something went wrong')}
                errorDescription={t(
                  'storages.s3Connectors.loadError',
                  'Failed to load S3 connectors. Please try again later.',
                )}
                retryLabel={t('label.retry', 'Retry')}
              />
              {tableStatus !== 'loading' &&
                tableStatus !== 'error' &&
                (showPagination ? (
                  <DataTablePagination />
                ) : (
                  <DataTableTableFooter paginationThreshold={PAGE_SIZE} />
                ))}
            </DataTableRoot>
          </div>
        </div>
      </div>
    </>
  );
};
