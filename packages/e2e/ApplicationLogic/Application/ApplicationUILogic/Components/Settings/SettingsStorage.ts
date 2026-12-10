import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';
import { expect, Page } from "@playwright/test";
import { Locator } from "playwright";

export class SettingsStorage extends BaseApplicationPage {
  constructor(page: Page) {
    super(page);
  }

  Containers  = {
    MainContainer: this.page.locator('[data-testid="accounts-storage-container"]'),
  };

  Elements = {
    HeaderTitle: this.page.locator('[data-testid="settings-header"]').locator('"Storage"'),
    SectionTitle: this.Containers.MainContainer.locator('"Storage"').first(),
    Usage: (limit: string) => this.Containers.MainContainer.getByText(new RegExp(`of ${limit}.*used`)),
    User: (user: string) => this.Containers.MainContainer.locator(`[data-component="Text"] >> "${user}"`),
  };
}