/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQueryClient } from '@tanstack/react-query';
import { Button, ModalOverlay, useSnackbar } from '@zextras/ui-components';
import { postSoapFetchRequest, soapFetch, useAllServers, useIsAdvanced } from '@zextras/ui-shared';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { Volume } from '../../../types';
import {
  ALIBABA,
  CENTRALIZED,
  CEPH,
  CLOUDIAN,
  CUSTOM_S3,
  EMC,
  FILEBLOB,
  OPENIO,
  S3,
  SCALITYS3,
  SWIFT,
  ZIMBRA_ADMIN_URN,
} from '../../constants';
import { createVoume } from '../../services/create-volume-service';
import { fetchSoap } from '../../services/s3-connector-service';
import { s3ConnectorVolumeQueryKeys } from '../../services/s3-connector-volume-query-keys';
import { setCurrentVolumeRequest } from '../../services/set-current-volume-service';
import { useAllVolumes } from '../../services/use-all-volumes';
import { useListS3Connectors } from '../../services/use-list-s3-connectors';
import { VerifyProgress } from '../s3-connectors/parts/verify/verify-progress';
import { CreateMailstoresVolume } from './create-volume/advanced-create-volume/create-mailstores-volume';
import { NewVolume } from './create-volume/new-volume';
import { DeleteVolumeModel } from './delete-volume-model';
import { ModifyVolume } from './modify-volume/modify-volume';
import { VolumeDataTable } from './volume-data-table';
import { VolumeErrorDetailsModal } from './volume-error-details-modal';
import styles from './volumes-list.module.css';

type SoapContentResponse = {
  Body?: {
    response?: {
      content?: string;
    };
  };
};

type ErrorPayload = {
  message?: unknown;
  details?: unknown;
  exception?: unknown;
};

function getNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  return value.trim() ? value : undefined;
}

function getFirstNonEmptyString(values: Array<unknown>): string | undefined {
  for (const value of values) {
    const parsed = getNonEmptyString(value);
    if (parsed) {
      return parsed;
    }
  }
  return undefined;
}

function extractErrorDetailsMessage(error: unknown, fallback: string): string {
  const directError = getNonEmptyString(error);
  if (directError) {
    return directError;
  }

  if (error === null || typeof error !== 'object') {
    return fallback;
  }

  const payload = error as ErrorPayload & { error?: unknown };
  const nestedDetails =
    payload.details && typeof payload.details === 'object'
      ? (payload.details as { details?: unknown; exception?: unknown })
      : undefined;

  return (
    getFirstNonEmptyString([
      payload.details,
      nestedDetails?.details,
      nestedDetails?.exception,
      payload.exception,
      payload.message,
      payload.error,
    ]) ?? fallback
  );
}

type VolumeSectionProps = {
  readonly title: string;
  readonly emptyTitle: string;
  readonly volumes: Array<Volume>;
  readonly isAdvanced: boolean;
  readonly includeCompression: boolean;
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly onRetry: () => void;
  readonly onOpen: (volume: Volume) => void;
};

const VolumeSection = ({ title, ...tableProps }: VolumeSectionProps) => {
  const titleId = useId();
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.sectionTitle}>
        <ds-text as="h3" id={titleId}>
          {title}
        </ds-text>
      </div>
      <div className={styles.tableHost}>
        <VolumeDataTable label={title} {...tableProps} />
      </div>
    </section>
  );
};

export function VolumesDetailPanel() {
  const { server = '' } = useParams<{ server: string }>();
  const [t] = useTranslation();
  const { data: isVolumeAllDetail = [] } = useListS3Connectors();
  const isAdvanced = useIsAdvanced();
  const [toggleWizardLocal, setToggleWizardLocal] = useState(false);
  const [toggleWizardExternal, setToggleWizardExternal] = useState(false);
  const [modifyVolumeToggle, setModifyVolumeToggle] = useState<boolean>(false);
  const { data: serverList = [] } = useAllServers();
  const selectedServerId = serverList?.find((s: { name?: string }) => s?.name === server)?.id ?? '';
  const [isPendingProgress, setIsPendingProgress] = useState<boolean>(false);
  const pendingOnCompleteRef = useRef<(() => void) | null>(null);
  const [volume, setVolume] = useState<Volume | undefined>({
    compressBlobs: '',
    compressionThreshold: '',
    fbits: 0,
    fgbits: 0,
    id: 0,
    isCurrent: true,
    mbits: 0,
    mgbits: 0,
    name: '',
    rootpath: '',
    type: 0,
  });
  const [open, setOpen] = useState<boolean>(false);
  const [errorDetailsMessage, setErrorDetailsMessage] = useState<string>('');
  const [isErrorDetailsOpen, setIsErrorDetailsOpen] = useState<boolean>(false);
  const queryClient = useQueryClient();
  const {
    data: volumeList = { primaries: [], indexes: [], secondaries: [] },
    isPending: volumesPending,
    isError: volumesError,
    refetch: refetchVolumes,
  } = useAllVolumes(server, selectedServerId, isAdvanced);
  const invalidateVolumes = (): void => {
    void queryClient.invalidateQueries({
      queryKey: s3ConnectorVolumeQueryKeys.allVolumes(selectedServerId),
    });
  };
  const createSnackbar = useSnackbar();

  const defaultCreateErrorMessage = t(
    'label.volume_create_error_default',
    'Something went wrong, please try again',
  );

  const openErrorDetailsModal = (message?: unknown): void => {
    setErrorDetailsMessage(extractErrorDetailsMessage(message, defaultCreateErrorMessage));
    setIsErrorDetailsOpen(true);
  };

  const showCreateErrorSnackbar = (detailsMessage?: unknown): void => {
    createSnackbar({
      severity: 'error',
      label: t('label.volume_detail_error', '{{message}}', {
        message: defaultCreateErrorMessage,
      }),
      action: {
        label: t('storage.dataVolumes.details', 'Details'),
        onClick: () => {
          openErrorDetailsModal(detailsMessage);
        },
      },
    });
  };

  const handleProgressComplete = (): void => {
    const onComplete = pendingOnCompleteRef.current;
    pendingOnCompleteRef.current = null;
    onComplete?.();
  };

  const closeHandler = (): void => {
    setOpen(false);
  };

  const deleteHandler = async (data: Volume | undefined): Promise<void> => {
    if (!data) {
      return;
    }
    if (isAdvanced) {
      await fetchSoap('zextras', {
        _jsns: ZIMBRA_ADMIN_URN,
        module: 'ZxPowerstore',
        action: 'doDeleteVolume',
        targetServers: server,
        volumeName: data?.name,
      })
        .then((res) => {
          const typedRes = res as SoapContentResponse;
          const result = JSON.parse(typedRes?.Body?.response?.content || '{}');
          const deleteResponse = Object.keys(result?.response).map(
            (key) => result?.response[key],
          )[0];
          if (deleteResponse?.ok) {
            createSnackbar({
              severity: 'success',
              label: t('label.volume_deleted', 'Volume deleted successfully'),
            });
            invalidateVolumes();
            setModifyVolumeToggle(false);
            setOpen(false);
          } else {
            createSnackbar({
              severity: 'error',
              label: t('label.volume_detail_error', '{{message}}', {
                message: 'Something went wrong, please try again',
              }),
            });
            setOpen(false);
          }
        })
        .catch(() => {
          createSnackbar({
            severity: 'error',
            label: t('label.volume_detail_error', '{{message}}', {
              message: 'Something went wrong, please try again',
            }),
          });
          invalidateVolumes();
          setOpen(false);
        });
    } else {
      const { id } = data;
      await soapFetch(
        'DeleteVolume',
        {
          _jsns: ZIMBRA_ADMIN_URN,
          module: 'ZxCore',
          action: 'DeleteVolumeRequest',
          id,
        },
        {
          targetServer: selectedServerId,
        },
      )
        .then((res) => {
          const typeResponse = res as { _jsns: string };
          if (typeResponse?._jsns === ZIMBRA_ADMIN_URN) {
            createSnackbar({
              severity: 'success',
              label: t('label.volume_deleted', 'Volume deleted successfully'),
            });
          }
          invalidateVolumes();
          setModifyVolumeToggle(false);
          setOpen(false);
        })
        .catch(() => {
          createSnackbar({
            severity: 'error',
            label: t('label.volume_detail_error', '{{message}}', {
              message: 'Something went wrong, please try again',
            }),
          });
          setVolume({
            compressBlobs: '',
            compressionThreshold: '',
            fbits: 0,
            fgbits: 0,
            id: 0,
            isCurrent: true,
            mbits: 0,
            mgbits: 0,
            name: '',
            rootpath: '',
            type: 0,
          });
          setModifyVolumeToggle(false);
          invalidateVolumes();
          setOpen(false);
        });
    }
  };

  const CreateAdvancedRequest = async (attr: Volume): Promise<void> => {
    setIsPendingProgress(true);
    const connectorDetails = isVolumeAllDetail?.filter(
      (items) => items?.uuid === attr?.bucketConfigurationId,
    );
    const obj: { [key: string]: string | boolean | number | undefined } = {};
    obj._jsns = ZIMBRA_ADMIN_URN;
    obj.module = 'ZxPowerstore';
    obj.action = 'doCreateVolume';
    obj.targetServers = server;
    obj.volumeName = attr?.volumeName;
    obj.volumeType = attr?.volumeType;
    obj.storeType = attr?.storeType;
    obj.isCurrent = attr?.isCurrent === 1;
    obj.accessKey = connectorDetails[0]?.accessKey;
    obj.secret = connectorDetails[0]?.secret;
    obj.bucketName = connectorDetails[0]?.bucketName;
    obj.url = connectorDetails[0]?.url;

    if (
      attr?.storeType?.toUpperCase() === ALIBABA?.toUpperCase() ||
      attr?.storeType?.toUpperCase() === CEPH?.toUpperCase() ||
      attr?.storeType?.toUpperCase() === CLOUDIAN?.toUpperCase() ||
      attr?.storeType?.toUpperCase() === EMC?.toUpperCase() ||
      attr?.storeType?.toUpperCase() === SCALITYS3?.toUpperCase() ||
      attr?.storeType?.toUpperCase() === CUSTOM_S3?.toUpperCase()
    ) {
      obj.bucketConfigurationId = attr?.bucketConfigurationId;
      obj.volumePrefix = attr?.volumePrefix;
      obj.centralized = attr?.centralized;
    }
    if (attr?.storeType?.toUpperCase() === S3?.toUpperCase()) {
      obj.bucketConfigurationId = attr?.bucketConfigurationId;
      obj.volumePrefix = attr?.volumePrefix;
      obj.centralized = attr?.centralized;
      obj.useInfrequentAccess = attr?.useInfrequentAccess;
      obj.infrequentAccessThreshold = attr?.infrequentAccessThreshold;
      obj.useIntelligentTiering = attr?.useIntelligentTiering;
    }
    // TODO : Fileblob, Centeralized, Open IO, Swift Mocks needs to be provided this is for future reference only
    if (attr?.storeType?.toUpperCase() === FILEBLOB?.toUpperCase()) {
      obj.volumePath = '';
      obj.volumeCompressed = false;
      obj.volumeThreshold = 4096;
    }
    if (attr?.storeType?.toUpperCase() === CENTRALIZED?.toUpperCase()) {
      obj.serverName = attr?.serverName;
    }
    if (attr?.storeType?.toUpperCase() === OPENIO?.toUpperCase()) {
      obj.url = '';
      obj.account = '';
      obj.namespace = '';
      obj.proxyPort = 1;
      obj.accountPort = 1;
      obj.ecd = '';
      obj.centralized = attr?.centralized;
    }
    if (attr?.storeType?.toUpperCase() === SWIFT?.toUpperCase()) {
      obj.url = '';
      obj.username = '';
      obj.password = '';
      obj.authenticationMethod = '';
      obj.authenticationMethodScope = '';
      obj.tenantId = '';
      obj.tenantName = '';
      obj.domain = '';
      obj.proxyHost = '';
      obj.proxyPort = 0;
      obj.proxyUsername = '';
      obj.proxyPassword = '';
      obj.publicHost = '';
      obj.privateHost = '';
      obj.region = '';
      obj.maxDeleteObjectsCount = 10;
      obj.centralized = attr?.centralized;
    }

    await fetchSoap('zextras', obj)
      .then(async (res) => {
        const typedRes = res as SoapContentResponse;
        const result = JSON.parse(typedRes?.Body?.response?.content || '{}');
        if (result?.ok) {
          if (result?.response[server]?.ok) {
            pendingOnCompleteRef.current = (): void => {
              invalidateVolumes();
              createSnackbar({
                severity: 'success',
                label: t('label.volume_created_msg', 'The volume has been created successfully'),
              });
              setToggleWizardLocal(false);
              setToggleWizardExternal(false);
            };
          } else {
            const errorDetails = result?.response?.[server]?.error?.message;
            pendingOnCompleteRef.current = (): void => {
              showCreateErrorSnackbar(errorDetails);
            };
          }
        } else {
          pendingOnCompleteRef.current = (): void => {
            showCreateErrorSnackbar();
          };
        }
        return typedRes;
      })
      .catch((error) => {
        pendingOnCompleteRef.current = (): void => {
          showCreateErrorSnackbar(error?.message);
        };
        return error;
      })
      .finally(() => {
        setIsPendingProgress(false);
      });
  };

  const CreateVolumeRequest = async (attr: Volume): Promise<void> => {
    setIsPendingProgress(true);
    if (isAdvanced) {
      let volType = 'primary';
      if (attr?.type === 2) {
        volType = 'secondary';
      } else if (attr?.type === 10) {
        volType = 'index';
      }
      void postSoapFetchRequest(
        `/service/admin/soap/zextras`,
        {
          _jsns: ZIMBRA_ADMIN_URN,
          module: 'ZxPowerstore',
          action: 'doCreateVolume',
          targetServers: server,
          volumeName: attr?.name,
          volumeType: volType,
          storeType: 'FILE_BLOB',
          volumePath: attr?.rootpath,
          volumeCompressed: attr?.compressBlobs,
          volumeThreshold: attr?.compressionThreshold,
          isCurrent: attr?.isCurrent === 1,
        },
        'zextras',
        // @ts-expect-error - needs a fix
      ).then(async (res: { Body: { response: { content: string } } }): Promise<void> => {
        const result = JSON.parse(res?.Body?.response?.content);
        const responseData = Object.values(result?.response)[0];
        const typeRes = responseData as {
          ok?: boolean;
          error?: unknown;
        };
        if (typeRes && typeRes?.ok === true) {
          let activateOutcome: 'success' | 'error' | null = null;
          if (attr?.isCurrent) {
            await postSoapFetchRequest(
              `/service/admin/soap/zextras`,
              {
                _jsns: ZIMBRA_ADMIN_URN,
                module: 'ZxPowerstore',
                action: 'doUpdateVolume',
                currentVolumeName: attr?.name,
                volumeCurrent: true,
              },
              'zextras',
            )
              .then(() => {
                activateOutcome = 'success';
              })
              .catch(() => {
                activateOutcome = 'error';
              });
          }
          pendingOnCompleteRef.current = (): void => {
            if (activateOutcome === 'success') {
              createSnackbar({
                severity: 'success',
                label: t('label.volume_active', '{{volumeName}} is Currently active', {
                  volumeName: attr?.name,
                }),
              });
            } else if (activateOutcome === 'error') {
              showCreateErrorSnackbar();
            }
            invalidateVolumes();
            createSnackbar({
              severity: 'success',
              label: t('label.volume_created_msg', 'The volume has been created successfully'),
            });
            setToggleWizardLocal(false);
            setToggleWizardExternal(false);
          };
        } else if (typeRes && typeRes?.ok === false) {
          const errorDetails = typeRes?.error;
          pendingOnCompleteRef.current = (): void => {
            showCreateErrorSnackbar(errorDetails);
          };
        }
        setIsPendingProgress(false);
      });
    } else {
      await createVoume(attr)
        .then(async (res) => {
          let activateOutcome: 'success' | 'error' | null = null;
          if (res?.volume && Array.isArray(res?.volume)) {
            const vol = res?.volume[0];

            if (vol?.id && attr?.isCurrent === 1) {
              await setCurrentVolumeRequest(vol.id, vol.type)
                .then(() => {
                  activateOutcome = 'success';
                })
                .catch(() => {
                  activateOutcome = 'error';
                });
            }
          }
          pendingOnCompleteRef.current = (): void => {
            if (activateOutcome === 'success') {
              createSnackbar({
                severity: 'success',
                label: t('label.volume_active', '{{volumeName}} is Currently active', {
                  volumeName: attr?.name,
                }),
              });
            } else if (activateOutcome === 'error') {
              showCreateErrorSnackbar();
            }
            invalidateVolumes();
            createSnackbar({
              severity: 'success',
              label: t('label.volume_created_msg', 'The volume has been created successfully'),
            });
            setToggleWizardLocal(false);
            setToggleWizardExternal(false);
          };
          setIsPendingProgress(false);
          return res;
        })
        .catch((error) => {
          pendingOnCompleteRef.current = (): void => {
            showCreateErrorSnackbar(error?.message);
          };
          setIsPendingProgress(false);
          return error;
        });
    }
  };

  function openVolume(nextVolume: Volume): void {
    setVolume(nextVolume);
    setModifyVolumeToggle(true);
  }

  function retryVolumes(): void {
    void refetchVolumes();
  }

  return (
    <>
      <VerifyProgress
        isPending={isPendingProgress}
        minDisplayMs={0}
        onComplete={handleProgressComplete}
      />
      {toggleWizardExternal && (
        <ModalOverlay
          open={toggleWizardExternal}
          label={`${server} | ${t('volume.create_storage_volume', 'Create Storage Volume')}`}
        >
          <CreateMailstoresVolume
            setToggleWizardExternal={setToggleWizardExternal}
            volName={server}
            CreateAdvancedRequest={CreateAdvancedRequest}
            CreateVolumeRequest={CreateVolumeRequest}
          />
        </ModalOverlay>
      )}
      {toggleWizardLocal && (
        <ModalOverlay
          open={toggleWizardLocal}
          label={t(
            'volume.serverName_volumes_create_mailstores_volume',
            '{{serverName}} | Create Mailstores Volume',
            { serverName: server },
          )}
        >
          <NewVolume
            setToggleWizardLocal={setToggleWizardLocal}
            setToggleWizardExternal={setToggleWizardExternal}
            volName={server}
            CreateVolumeRequest={CreateVolumeRequest}
          />
        </ModalOverlay>
      )}
      {modifyVolumeToggle && volume && (
        <ModalOverlay open={modifyVolumeToggle} label={t('label.volume_details', 'Volume details')}>
          <ModifyVolume
            volumeId={volume?.id ?? 0}
            volumeName={volume?.name ?? ''}
            setOpen={setOpen}
            setModifyVolumeToggle={setModifyVolumeToggle}
            getAllVolumesRequest={invalidateVolumes}
            selectedServerId={selectedServerId}
            volumeList={volumeList}
            onShowErrorSnackbar={showCreateErrorSnackbar}
          />
        </ModalOverlay>
      )}
      <VolumeErrorDetailsModal
        open={isErrorDetailsOpen}
        message={errorDetailsMessage}
        onClose={(): void => {
          setIsErrorDetailsOpen(false);
        }}
      />

      <div className={styles.panel}>
        {open && (
          <DeleteVolumeModel
            open={open}
            closeHandler={closeHandler}
            deleteHandler={deleteHandler}
            volumeDetail={volume}
          />
        )}
        <div className={styles.title}>
          <ds-text as="h2" weight="bold">
            {t('volume.serverName_volumes', '{{serverName}} Volumes', {
              serverName: server,
            })}
          </ds-text>
        </div>
        <ds-divider></ds-divider>
        <div className={styles.content}>
          <div className={styles.toolbar}>
            <Button
              label={t('label.new_volume_button', 'NEW VOLUME')}
              icon="PlusOutline"
              color="primary"
              onClick={(): void => {
                if (isAdvanced) {
                  setToggleWizardExternal(!toggleWizardExternal);
                } else {
                  setToggleWizardLocal(!toggleWizardLocal);
                }
              }}
            />
          </div>
          <VolumeSection
            title={t('volume.primary_helperText', 'Primary')}
            emptyTitle={t('volume.no_primary_volumes', 'No primary volumes')}
            volumes={volumeList.primaries}
            isAdvanced={isAdvanced}
            includeCompression
            isPending={volumesPending}
            isError={volumesError}
            onRetry={retryVolumes}
            onOpen={openVolume}
          />
          {isAdvanced && (
            <VolumeSection
              title={t('volume.secondary_helperText', 'Secondary')}
              emptyTitle={t('volume.no_secondary_volumes', 'No secondary volumes')}
              volumes={volumeList.secondaries}
              isAdvanced={isAdvanced}
              includeCompression
              isPending={volumesPending}
              isError={volumesError}
              onRetry={retryVolumes}
              onOpen={openVolume}
            />
          )}
          <VolumeSection
            title={t('volume.indexer_helperText', 'Indexer')}
            emptyTitle={t('volume.no_indexer_volumes', 'No indexer volumes')}
            volumes={volumeList.indexes}
            isAdvanced={isAdvanced}
            includeCompression={false}
            isPending={volumesPending}
            isError={volumesError}
            onRetry={retryVolumes}
            onOpen={openVolume}
          />
        </div>
      </div>
    </>
  );
}
