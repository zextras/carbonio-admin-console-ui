import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { expect } from '@playwright/test';

export class Operations extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers  = {
    OperationsTable: this.page.locator('[class*="_tableContainer_"]'),
  };

  Elements = {
    HomeTitle: this.page.locator('"Operations"').first(),
    RunningTitle: this.page.locator('"Running Operations"').first(),
    QueuedTitle: this.page.locator('"Queued Operations"').first(),
    DoneTitle: this.page.locator('"Operations Done"').first(),
  };

  Tabs = {
    Running: this.page.locator('[class*="listItem"]').locator('"Running"'),
    Queued: this.page.locator('"Queued"').nth(1),
    Done: this.page.locator('"Done"').nth(1),
  }; 

  Inputs = {
    SearchInput: this.page.locator('[name="Search for a completed operation"]'),
  };
}