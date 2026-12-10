import { Page } from 'playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class ClassOfServiceSideMenu extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  SideMenu = {
    General: this.page.locator('"GENERAL"'),
    COSList: this.page.locator('"COS List"'),
    Features: this.page.locator('"Features"').nth(1),
    Chat: this.page.locator('"Chat"'),
    Preferences: this.page.locator('"Preferences"').last(),
    ServerPools: this.page.locator('"Server Pools"').nth(1),
    Advanced: this.page.locator('"Advanced"').last(),
  };

  Textboxes = {
    // The label changes once a COS is selected
    // (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/cos-list-panel.tsx:171-175).
    Input: this.page.getByRole('combobox', {name: /^(Select a Class of Service|I want to see this COS)$/}),
  };

  Elements = {
    COSInDropdown: this.page.getByRole('listbox'),
  };

  async SelectCOS(cosName: string) {
    await this.Textboxes.Input.fill(cosName);
    await this.Elements.COSInDropdown.getByRole('option', {name: cosName, exact: true}).click();
  };
}
