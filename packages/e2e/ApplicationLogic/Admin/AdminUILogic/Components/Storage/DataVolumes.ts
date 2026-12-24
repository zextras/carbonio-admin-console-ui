import {type Page} from '@playwright/test';

export function dataVolumes(page: Page) {
  // The page heading is "<server> Volumes".
  const headerTitle = page.getByRole('heading', {name: /^.+ Volumes$/, level: 2});

  const primaryVolumesTable = page.getByRole('table', {name: 'Primary', exact: true});
  const secondaryVolumesTable = page.getByRole('table', {name: 'Secondary', exact: true});
  const indexerVolumesTable = page.getByRole('table', {name: 'Indexer', exact: true});

  // Each table sits in a section named by its heading, which also holds that table's result line.
  const primarySection = page.getByRole('region', {name: 'Primary', exact: true});
  const secondarySection = page.getByRole('region', {name: 'Secondary', exact: true});
  const indexerSection = page.getByRole('region', {name: 'Indexer', exact: true});

  const newVolumeButton = page.getByRole('button', {name: 'NEW VOLUME', exact: true});

  const columnHeader = (table: typeof primaryVolumesTable, name: string) =>
    table.getByRole('columnheader', {name, exact: true});

  // The header row holds column headers only, so the rows with cells are the volumes.
  const volumeRows = (table: typeof primaryVolumesTable) =>
    table.getByRole('row').filter({has: page.getByRole('cell')});

  const resultCountLabel = (count: number) => `${count} result${count === 1 ? '' : 's'}`;

  return {
    headerTitle,
    primaryVolumesTable,
    secondaryVolumesTable,
    indexerVolumesTable,
    primarySection,
    secondarySection,
    indexerSection,
    newVolumeButton,
    columnHeader,
    volumeRows,
    resultCountLabel,
  };
}
