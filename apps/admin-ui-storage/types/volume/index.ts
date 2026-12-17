/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type Volume = {
  id?: number;
  name?: string;
  rootpath?: string;
  type?: number;
  compressBlobs?: string;
  compressionThreshold?: string;
  mgbits?: number;
  mbits?: number;
  fgbits?: number;
  fbits?: number;
  isCurrent?: boolean | number;
  inUse?: boolean | number | string;
  availableSpace?: number;
  bucketConfigurationId?: string;
  centralized?: boolean;
  compressed?: boolean;
  uuid?: string;
  tieringSupported?: boolean;
  infrequentAccessThreshold?: number | string;
  isDrivePrimary?: boolean;
  path?: string;
  storeType?: string;
  threshold?: number;
  totalSpace?: number;
  useInfrequentAccess?: boolean;
  useIntelligentTiering?: boolean;
  volumePrefix?: string;
  volumeType?: string;
  volumeName?: string;
  serverName?: string;
};

/**
 * Normalized volume state used in ModifyVolume component.
 */
export type VolumeDetailState = {
  name: string;
  id: number;
  type: number;
  compressBlobs: boolean;
  isCurrent: boolean;
  rootpath: string;
  compressionThreshold: string;
};

export type VolumeType =
  | {
      label?: string;
      value?: number | undefined;
    }
  | undefined;

export type S3ConnectorVolume = {
  bucketName?: string;
  protocol?: string;
  storeType?: string;
  tieringSupported?: boolean;
  accessKey?: string;
  secret?: string;
  label?: string;
  uuid?: string;
  signatureVersion?: string;
  url?: string;
  'usage in powerstore volumes'?: string | Array<string>;
  'usage in external backup'?: string | Array<string>;
  notes?: string;
  region?: string;
};

export type Bucket = {
  label?: string;
  value?: string;
};

export type typeVolApiProperty = {
  _jsns: string;
  module: string;
  action: string;
  targetServers: string;
  volumeType: string;
  storeType?: string;
  isCurrent?: boolean | number;
  currentVolumeName?: string;
};

export type TestConnectionObjectType = {
  _jsns: string;
  module?: string;
  action?: string;
  targetServers?: string; // This property is optional
  bucketId?: string;
  storeType?: string;
  bucketName?: string;
  label?: string;
  notes?: string;
  accessKey?: string;
  secret?: string;
  region?: string;
  signatureVersion?: string;
  protocol?: string;
  url?: string;
  prefix?: string;
  targetServer?: string;
  bucketConfigurationId?: string;
};

export type S3Region = {
  id: string;
  description: string;
};

export type S3Connector = {
  uuid: string;
  label: string;
  bucketName: string;
  region: string;
  storeType?: string;
  url?: string;
  accessKey?: string;
  secret?: string;
  destinationPath?: string;
  prefix?: string;
  insecureHttps?: boolean;
  tieringSupported?: boolean;
  chunkEncoding?: boolean;
  calculateMD5WhenDeleting?: boolean;
  directorySymbol?: string;
  notes?: string;
  'usage in external backup'?: string | Array<{ server?: string } | Record<string, string>>;
  'usage in powerstore volumes'?:
    | string
    | Array<{ server?: string; volume?: string } | Record<string, string>>;
  'usage in powerstore volume'?:
    | string
    | Array<{ server?: string; volume?: string } | Record<string, string>>;
  usage?: string | Array<unknown>;
};

export type S3ConnectorUsageValue =
  | string
  | Array<{ server?: string; volume?: string } | Record<string, string>>
  | Array<unknown>;

export type S3ConnectorRow = {
  uuid: string;
  id: string;
  label: string;
  bucketName: string;
  region: string;
  url: string;
  accessKey: string;
  prefix: string;
  insecureHttps: string;
  notes: string;
  storeType: string;
  secret?: string;
  'usage in external backup': S3ConnectorUsageValue;
  'usage in powerstore volumes': S3ConnectorUsageValue;
  'usage in powerstore volume': S3ConnectorUsageValue;
  usage: S3ConnectorUsageValue;
};

export type ListS3RegionsResponseContent = {
  ok: boolean;
  response?: {
    values: Array<S3Region>;
  };
  error?: string;
};

export type ListS3ConnectorResponseContent = {
  ok: boolean;
  response?: {
    values: Array<S3Connector>;
  };
  error?: string;
};

export type CreateS3ConnectorRequest = {
  _jsns: string;
  module: 'ZxPowerstore';
  action: 'createS3Connector';
  iAmSure: boolean;
  bucketName: string;
  label: string;
  region: string;
  url?: string;
  accessKey?: string;
  secret?: string;
  destinationPath?: string;
  insecureHttps?: boolean;
  notes?: string;
};

export type UpdateS3ConnectorRequest = {
  _jsns: string;
  module: 'ZxPowerstore';
  action: 'updateS3Connector';
  uuid: string;
  iAmSure: boolean;
  bucketName?: string;
  label?: string;
  region?: string;
  url?: string;
  accessKey?: string;
  secret?: string;
  prefix?: string;
  insecureHttps?: boolean;
  notes?: string;
};

export type DeleteS3ConnectorRequest = {
  _jsns: string;
  module: 'ZxPowerstore';
  action: 'deleteS3Connector';
  uuid: string;
  iAmSure: boolean;
};

export type TestS3ConnectorRequest = Omit<UpdateS3ConnectorRequest, 'action' | 'iAmSure'> & {
  action: 'testS3Connector';
};

export type S3ConnectorApiError = {
  code?: string;
  message?: string;
  time?: number;
  details?: Record<string, string>;
};

export type S3ConnectorMutationResponse = {
  ok?: boolean;
  response?: {
    message?: string;
  };
  error?: string | S3ConnectorApiError;
  message?: string;
};

export type CreateVolumeRequest = {
  compressBlobs?: string | boolean;
  compressionThreshold?: string | number;
  isCurrent?: boolean | number;
  name?: string;
  rootpath?: string;
  type?: number;
};

export type CreateVolumeResponse = {
  volume?: Array<Volume>;
  _jsns?: string;
};

/**
 * Payload built from the advanced create-volume wizard form and forwarded to
 * the parent's `CreateAdvancedRequest` callback (which enriches it with bucket
 * credentials and posts the SOAP `doCreateVolume` request).
 */
export type CreateAdvancedVolumePayload = {
  volumeName: string;
  volumeType: string | undefined;
  storeType: string;
  bucketConfigurationId: string;
  volumePrefix: string;
  centralized: boolean;
  isCurrent: 0 | 1;
  useInfrequentAccess: boolean;
  infrequentAccessThreshold: string;
  useIntelligentTiering: boolean;
};

export type SetCurrentVolumeRequest = {
  _jsns: string;
  id: number | string;
  type?: number;
};

/**
 * Allocation type used in dropdowns (e.g. "Local Block Device", "Object Storage")
 */
export type VolumeAllocationItem = {
  label: string;
  value: number;
};

/**
 * Wizard state for creating a new local volume (CE mode)
 */
export type VolumeWizardDetail = {
  id?: string | number;
  volumeName?: string;
  volumeMain?: number | string;
  tieringSupported?: boolean;
  path?: string;
  isCurrent?: boolean;
  isCompression?: boolean;
  compressionThreshold?: string | number;
  volumeAllocation?: number | string;
};

/**
 * Wizard state for creating a new advanced volume (ZxPowerstore mode)
 */
export type AdvancedVolumeWizardDetail = VolumeWizardDetail & {
  useInfrequentAccess?: boolean;
  useIntelligentTiering?: boolean;
  centralized?: boolean;
  infrequentAccessThreshold?: number | string;
  volumePrefix?: string;
  bucketConfigurationId?: string;
  bucketName?: string;
  unusedBucketType?: string;
  bucketId?: string;
  prefix?: string;
  volumeType?: string;
  storeType?: string;
};

/**
 * Props passed to wizard step button components (CancelButton, PrevButton, NextButton).
 * The wizard injects ButtonProps plus extra fields like toggleNextBtn, completeLoading, etc.
 */
export type WizardButtonProps = Partial<import('react').ButtonHTMLAttributes<HTMLButtonElement>> &
  Record<string, unknown>;

/**
 * Props for the WizardInSection wrapper component.
 */
export type WizardInSectionProps = {
  wizard: React.ReactNode;
  wizardFooter: React.ReactNode;
  setToggleWizardSection: (v: boolean) => void;
  externalData: string;
};

/**
 * Props for CreateMailstoresVolume (advanced wizard)
 */
export type CreateMailstoresVolumeProps = {
  setToggleWizardExternal: (v: boolean) => void;
  volName: string;
  CreateAdvancedRequest: (payload: CreateAdvancedVolumePayload) => void;
  CreateVolumeRequest: (attr: Partial<Volume>) => void;
};

/**
 * Props for NewVolume (CE wizard)
 */
export type NewVolumeProps = {
  setToggleWizardLocal: (v: boolean) => void;
  setToggleWizardExternal: (v: boolean) => void;
  volName: string;
  CreateVolumeRequest: (attr: Partial<Volume>) => void;
  isLoading: boolean;
};

/**
 * Props for MailstoresCreate step
 */
export type MailstoresCreateProps = {
  onSelection: (data: Record<string, unknown>, flag: boolean) => void;
  externalData: string;
  setCompleteLoading: (v: boolean) => void;
};

/**
 * Props for IndexerVolumeTable
 */
export type IndexerVolumeTableProps = {
  readonly label: string;
  readonly volumes: Array<Volume>;
  readonly selectedRows: Array<string>;
  readonly onSelectionChange: (selected: Array<string>) => void;
  readonly headers: Array<{ id: string; label: string; width: string; bold?: boolean }>;
  readonly onClick: (index: number) => void;
  readonly isAdvanced: boolean;
};

/**
 * Props for DeleteVolumeModel
 */
export type DeleteVolumeModelProps = {
  readonly open: boolean;
  readonly closeHandler: () => void;
  readonly deleteHandler: (data: Volume | undefined) => void;
  readonly volumeDetail: Volume | undefined;
};

/**
 * Props for ModifyVolume
 */
export type ModifyVolumeProps = {
  volumeId: number | string;
  setModifyVolumeToggle: (v: boolean) => void;
  getAllVolumesRequest: () => void;
  selectedServerId: string;
  volumeList: {
    primaries: Array<Volume>;
    indexes: Array<Volume>;
    secondaries: Array<Volume>;
  };
  setOpen: (v: boolean) => void;
  onShowErrorSnackbar?: (errorDetails?: unknown) => void;
};

/**
 * Props for AdvancedMailstoresConfig step
 */
export type AdvancedMailstoresConfigProps = {
  readonly onSelection: (data: Record<string, unknown>, flag: boolean) => void;
  readonly externalData: string;
};

/**
 * Props for AdvancedMailstoresDefinition step
 */
export type AdvancedMailstoresDefinitionProps = {
  externalData: string;
};

/**
 * Props for AdvancedMailstoresCreate step
 */
export type AdvancedMailstoresCreateProps = {
  setCompleteLoading: (v: boolean) => void;
};
