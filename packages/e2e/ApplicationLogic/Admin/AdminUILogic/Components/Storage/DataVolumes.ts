import {type Page} from '@playwright/test';

export function dataVolumes(page: Page) {
  const headerTitle = page.locator('"Data Volumes"').first();

  const volumesTableRow = page.locator('[class*="_tableContainer_"]');

  const newVolumeButton = page.locator('"NEW VOLUME"');

  return {
    headerTitle,
    volumesTableRow,
    newVolumeButton,
  };
}
