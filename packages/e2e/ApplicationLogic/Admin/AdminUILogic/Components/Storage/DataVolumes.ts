import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DataVolumes extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Title = {
    HeaderTitle: this.page.locator('"Data Volumes"').first(),
  }

  Elements = {
    VolumesTableRow: this.page.locator('[class*="_tableContainer_"]'),
  };

  Buttons = { 
    NewVolume: this.page.locator('"NEW VOLUME"'),
  };
};
