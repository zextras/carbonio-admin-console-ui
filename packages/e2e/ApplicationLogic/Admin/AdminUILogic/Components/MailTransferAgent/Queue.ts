import { Locator, Page } from "playwright";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";

export class Queue extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('"Queue"').first(),
  };

  Buttons = {
    RestartScan: this.page.locator('"Restart Scan"'),
    FlushQueues: this.page.locator('"Flush queues"'),
  };

  TableContainer= {
    Table: this.page.locator('[class*="_tableContainer"]'),    
  };
}

