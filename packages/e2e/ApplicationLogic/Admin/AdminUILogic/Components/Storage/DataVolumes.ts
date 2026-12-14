import {type Page} from '@playwright/test';

export function dataVolumes(page: Page) {
  // The page heading is "<server> Volumes".
  const headerTitle = page.getByRole('heading', {name: /^.+ Volumes$/, level: 2});

  const primaryVolumesTable = page.getByRole('table', {name: 'Primary', exact: true});
  const secondaryVolumesTable = page.getByRole('table', {name: 'Secondary', exact: true});

  const newVolumeButton = page.getByRole('button', {name: 'NEW VOLUME', exact: true});

  return {
    headerTitle,
    primaryVolumesTable,
    secondaryVolumesTable,
    newVolumeButton,
  };
}
