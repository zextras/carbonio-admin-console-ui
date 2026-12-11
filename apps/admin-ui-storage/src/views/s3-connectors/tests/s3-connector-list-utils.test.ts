/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { S3ConnectorRow } from '../../../../types';
import {
  buildTestS3ConnectorRequest,
  clampPageIndex,
  filterS3Connectors,
  LABEL_SORT,
  normalizeS3Sorting,
  pageS3Connectors,
  sortS3Connectors,
} from '../s3-connector-list-utils';

const CONNECTORS: Array<S3ConnectorRow> = [
  {
    uuid: 'id-b',
    id: 'id-b',
    label: 'Bravo',
    bucketName: 'zeta-bucket',
    region: 'us',
    url: '',
    accessKey: '',
    prefix: '',
    insecureHttps: 'false',
    notes: '',
    storeType: 'S3',
    'usage in external backup': '',
    'usage in powerstore volumes': '',
    'usage in powerstore volume': '',
    usage: '',
  },
  {
    uuid: 'id-a',
    id: 'id-a',
    label: 'Alpha',
    bucketName: 'alpha-bucket',
    region: 'eu',
    url: 'https://s3.example',
    accessKey: 'key',
    prefix: '',
    insecureHttps: 'true',
    notes: '',
    storeType: 'S3',
    'usage in external backup': '',
    'usage in powerstore volumes': '',
    'usage in powerstore volume': '',
    usage: '',
  },
];

describe('s3 connector list utils', () => {
  it('filters by descriptive name and bucket name', () => {
    expect(filterS3Connectors(CONNECTORS, 'alp').map((connector) => connector.uuid)).toEqual([
      'id-a',
    ]);
    expect(filterS3Connectors(CONNECTORS, 'zeta').map((connector) => connector.uuid)).toEqual([
      'id-b',
    ]);
    expect(filterS3Connectors(CONNECTORS, 'id-a')).toEqual([]);
  });

  it('sorts by descriptive name and falls back to that order', () => {
    expect(sortS3Connectors(CONNECTORS, LABEL_SORT).map((connector) => connector.label)).toEqual([
      'Alpha',
      'Bravo',
    ]);
    expect(sortS3Connectors(CONNECTORS, []).map((connector) => connector.label)).toEqual([
      'Alpha',
      'Bravo',
    ]);
    expect(
      sortS3Connectors(CONNECTORS, [{ id: 'label', desc: true }]).map(
        (connector) => connector.label,
      ),
    ).toEqual(['Bravo', 'Alpha']);
  });

  it('sorts by bucket name', () => {
    expect(
      sortS3Connectors(CONNECTORS, [{ id: 'bucketName', desc: false }]).map(
        (connector) => connector.bucketName,
      ),
    ).toEqual(['alpha-bucket', 'zeta-bucket']);
  });

  it('keeps only one sortable column and restores the default sort', () => {
    expect(normalizeS3Sorting([{ id: 'id', desc: true }])).toEqual(LABEL_SORT);
    expect(normalizeS3Sorting([{ id: 'bucketName', desc: true }])).toEqual([
      { id: 'bucketName', desc: true },
    ]);
  });

  it('clamps the page and slices the current page', () => {
    expect(clampPageIndex({ pageIndex: 3, pageSize: 10 }, 12)).toEqual({
      pageIndex: 1,
      pageSize: 10,
    });
    const many = Array.from({ length: 12 }, (_, index) => ({
      ...CONNECTORS[0],
      uuid: `id-${index}`,
      id: `id-${index}`,
      label: `Name ${index}`,
    }));
    expect(pageS3Connectors(many, { pageIndex: 1, pageSize: 10 }).map((row) => row.uuid)).toEqual([
      'id-10',
      'id-11',
    ]);
  });

  it('builds a saved-connector test request without credentials', () => {
    expect(buildTestS3ConnectorRequest(CONNECTORS[1])).toEqual({
      _jsns: 'urn:zimbraAdmin',
      module: 'ZxPowerstore',
      action: 'testS3Connector',
      uuid: 'id-a',
      label: 'Alpha',
      bucketName: 'alpha-bucket',
      url: 'https://s3.example',
      region: 'eu',
      insecureHttps: true,
    });
    expect(buildTestS3ConnectorRequest(CONNECTORS[0]).url).toBe('-');
    expect(buildTestS3ConnectorRequest(CONNECTORS[0]).insecureHttps).toBe(false);
  });
});
